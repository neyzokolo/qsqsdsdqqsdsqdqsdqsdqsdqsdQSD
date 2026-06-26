import {
  ChannelType,
  PermissionsBitField,
  EmbedBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder
} from 'discord.js';
import {
  getGuildConfig,
  saveGuildConfig,
  countOpenTicketsForUser,
  createTicket,
  getTicket,
  updateTicket
} from '../utils/store.js';
import { buildTicketButtons, buildPanel } from '../utils/ticketPanel.js';
import { getHelpEmbed, getHelpMenu } from '../commands/help.js';
import { createLicense, addLog, checkLicense, isLicenseUsed, getLicenseInfo, readLicenses, writeLicensesData } from '../managelicense/database.js';
import { deployBot, updateBot, deleteBot } from '../managelicense/deploy.js';

const ADMIN_IDS = ['1400111418358894646', '1493687984862789642', '1332072417878737062'];

// ── Helpers config ticket ──────────────────────────────────────────────────
import { buildTicketConfigEmbed, buildOptionEmbed, buildOptionEditMenu, buildMainComponents } from '../commands/ticket.js';
// ──────────────────────────────────────────────────────────────────────────

function generateLicenseKey() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const make = (len) =>
    Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join('');

  return `GS-${make(4)}-${make(4)}-${make(4)}`;
}

export default {
  name: 'interactionCreate',
  async execute(interaction) {
    try {
    // 🔵 MENU HELP
    if (interaction.isStringSelectMenu() && interaction.customId === 'help_menu') {
      const category = interaction.values[0];

      return interaction.update({
        embeds: [getHelpEmbed(category)],
        components: [getHelpMenu(category)]
      });
    }

    // 🚀 BOUTON OUVERTURE MODAL DEPLOY
    if (interaction.isButton() && interaction.customId === 'open_deploy_modal') {
      if (!ADMIN_IDS.includes(interaction.user.id)) {
        return interaction.reply({ content: '⛔ Permission refusée.', ephemeral: true });
      }

      const modal = new ModalBuilder()
        .setCustomId('deploy_bot_modal')
        .setTitle('Déployer un bot');

      const licenseInput = new TextInputBuilder()
        .setCustomId('license')
        .setLabel('Clé de licence (GS-XXXX-XXXX-XXXX)')
        .setStyle(TextInputStyle.Short)
        .setRequired(true)
        .setPlaceholder('GS-ABCD-1234-EFGH');

      const tokenInput = new TextInputBuilder()
        .setCustomId('token')
        .setLabel('Token du bot Discord')
        .setStyle(TextInputStyle.Short)
        .setRequired(true)
        .setPlaceholder('MTIz...');

      modal.addComponents(
        new ActionRowBuilder().addComponents(licenseInput),
        new ActionRowBuilder().addComponents(tokenInput)
      );

      return interaction.showModal(modal);
    }

    // 📩 TRAITEMENT DU MODAL DEPLOY
    if (interaction.isModalSubmit() && interaction.customId === 'deploy_bot_modal') {
      if (!ADMIN_IDS.includes(interaction.user.id)) {
        return interaction.reply({ content: '⛔ Permission refusée.', ephemeral: true });
      }

      await interaction.deferReply({ ephemeral: true });

      const licenseKey = interaction.fields.getTextInputValue('license').trim();
      const botToken = interaction.fields.getTextInputValue('token').trim();

      try {
        const isValid = await checkLicense(licenseKey);
        if (!isValid) {
          return interaction.editReply({
            embeds: [{
              title: '❌ Licence invalide',
              description: 'La clé de licence est invalide ou expirée.',
              color: 0xFF0000,
              footer: { text: "Graph'Studio Deploy System" },
              timestamp: new Date()
            }]
          });
        }

        const alreadyUsed = await isLicenseUsed(licenseKey);
        let result;

        if (alreadyUsed) {
          result = await updateBot(licenseKey, { token: botToken, deployedBy: interaction.user.id });
        } else {
          result = await deployBot(licenseKey, { token: botToken, deployedBy: interaction.user.id });
        }

        if (result.status === 'success') {
          if (!alreadyUsed) {
            await addLog('BOT_DEPLOY', interaction.user.id, {
              licenseKey,
              botId: result.licenseInfo.botId
            });
          }

          return interaction.editReply({
            embeds: [{
              title: alreadyUsed ? '✅ Bot mis à jour avec succès' : '✅ Bot déployé avec succès',
              description: alreadyUsed
                ? 'Le bot existant a été mis à jour et redémarré.'
                : 'Votre bot est maintenant en ligne et fonctionne automatiquement !',
              color: 0x00FF00,
              fields: [
                { name: '🔑 Licence', value: `\`${licenseKey}\``, inline: false },
                { name: '🤖 Bot ID', value: `\`${result.licenseInfo.botId || 'N/A'}\``, inline: true },
                { name: '📊 Statut', value: '🟢 En ligne', inline: true },
                { name: '📁 Dossier', value: `\`${result.botFolder}\``, inline: false },
                { name: alreadyUsed ? '🔄 Mis à jour le' : '⏰ Déployé le', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: false }
              ],
              timestamp: new Date(),
              footer: { text: "Graph'Studio Deploy System" }
            }]
          });
        } else {
          return interaction.editReply({
            embeds: [{
              title: '❌ Échec du déploiement',
              description: `\`${result.message}\``,
              color: 0xFF0000,
              footer: { text: "Graph'Studio Deploy System" },
              timestamp: new Date()
            }]
          });
        }
      } catch (error) {
        console.error('[DEPLOY MODAL] ❌', error);
        return interaction.editReply({ content: `❌ Erreur: ${error.message}` });
      }
    }

    // 🔘 BOUTON OUVERTURE MODAL LICENSE
    if (interaction.isButton() && interaction.customId === 'open_license_modal') {
      if (!ADMIN_IDS.includes(interaction.user.id)) {
        return interaction.reply({
          content: '⛔ Permission refusée.',
          ephemeral: true
        });
      }

      const modal = new ModalBuilder()
        .setCustomId('create_license_modal')
        .setTitle('Créer une licence');

      const userIdInput = new TextInputBuilder()
        .setCustomId('userid')
        .setLabel("ID utilisateur")
        .setStyle(TextInputStyle.Short)
        .setRequired(true)
        .setPlaceholder('123456789012345678');

      const botIdInput = new TextInputBuilder()
        .setCustomId('botid')
        .setLabel('ID bot')
        .setStyle(TextInputStyle.Short)
        .setRequired(true)
        .setPlaceholder('123456789012345678');

      const durationInput = new TextInputBuilder()
        .setCustomId('duration')
        .setLabel('Durée (1m, 2m, 6m, lifetime)')
        .setStyle(TextInputStyle.Short)
        .setRequired(true)
        .setPlaceholder('1m');

      modal.addComponents(
        new ActionRowBuilder().addComponents(userIdInput),
        new ActionRowBuilder().addComponents(botIdInput),
        new ActionRowBuilder().addComponents(durationInput)
      );

      return interaction.showModal(modal);
    }

    // 📩 TRAITEMENT DU MODAL LICENSE
    if (interaction.isModalSubmit() && interaction.customId === 'create_license_modal') {
      if (!ADMIN_IDS.includes(interaction.user.id)) {
        return interaction.reply({ content: '⛔ Permission refusée.', ephemeral: true });
      }

      const userId = interaction.fields.getTextInputValue('userid').trim();
      const botId = interaction.fields.getTextInputValue('botid').trim();
      const duration = interaction.fields.getTextInputValue('duration').trim().toLowerCase();

      const durationMap = { '1m': 30, '2m': 60, '6m': 180, 'lifetime': 36500 };
      const durationDays = durationMap[duration];

      if (!durationDays) {
        return interaction.reply({
          content: '❌ Durée invalide. Utilise : `1m`, `2m`, `6m` ou `lifetime`.',
          ephemeral: true
        });
      }

      await interaction.deferReply({ ephemeral: true });

      try {
        const licenseKey = generateLicenseKey();
        const expiresAt = durationDays >= 36500 ? null : Date.now() + durationDays * 24 * 60 * 60 * 1000;

        await createLicense(userId, botId, durationDays, licenseKey);
        await addLog('LICENSE_CREATE', interaction.user.id, { licenseKey, botId, targetUserId: userId, durationDays });

        // Crée le salon dans la catégorie licence
        const CATEGORY_ID = '1492297478920212721';
        let channel = null;
        try {
          const guild = interaction.guild;
          const member = await guild.members.fetch(userId).catch(() => null);
          const username = member?.user?.username || userId;

          channel = await guild.channels.create({
            name: `licence-${username}`.toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 90),
            parent: CATEGORY_ID,
            permissionOverwrites: [
              { id: guild.roles.everyone.id, deny: ['ViewChannel'] },
              { id: userId, allow: ['ViewChannel', 'SendMessages', 'ReadMessageHistory'] }
            ]
          });

          // Ajoute les admins si présents dans le serveur
          for (const adminId of ADMIN_IDS) {
            try {
              await channel.permissionOverwrites.create(adminId, { ViewChannel: true, SendMessages: true, ReadMessageHistory: true });
            } catch {}
          }

          const expireText = expiresAt
            ? `<t:${Math.floor(expiresAt / 1000)}:F> (<t:${Math.floor(expiresAt / 1000)}:R>)`
            : '♾️ Lifetime';

          const channelEmbed = new EmbedBuilder()
            .setColor('#2b5cff')
            .setTitle('🔑 Votre Licence')
            .setDescription(`Bienvenue <@${userId}> ! Voici les informations de votre licence.`)
            .addFields(
              { name: '🔑 Clé de licence', value: `\`\`\`${licenseKey}\`\`\``, inline: false },
              { name: '🤖 Bot ID', value: `\`${botId}\``, inline: true },
              { name: '⏱️ Durée', value: duration === 'lifetime' ? '♾️ Lifetime' : duration, inline: true },
              { name: '📅 Expiration', value: expireText, inline: false },
              { name: '📋 Instructions', value: '1. Utilise ta clé avec `+deploybot`\n2. Entre ton token de bot Discord\n3. Ton bot sera déployé automatiquement', inline: false }
            )
            .setTimestamp()
            .setFooter({ text: "Graph'Studio License System" });

          const buttons = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
              .setCustomId(`license_deploy_${licenseKey}`)
              .setLabel('🚀 Déployer')
              .setStyle(ButtonStyle.Success),
            new ButtonBuilder()
              .setCustomId(`license_renew_${licenseKey}`)
              .setLabel('🔄 Renouveler')
              .setStyle(ButtonStyle.Primary),
            new ButtonBuilder()
              .setCustomId(`license_revoke_${licenseKey}`)
              .setLabel('🗑️ Révoquer')
              .setStyle(ButtonStyle.Danger),
            new ButtonBuilder()
              .setCustomId(`license_close_${licenseKey}`)
              .setLabel('🔒 Fermer salon')
              .setStyle(ButtonStyle.Secondary)
          );

          await channel.send({ content: `<@${userId}>`, embeds: [channelEmbed], components: [buttons] });
        } catch (chErr) {
          console.error('[LICENSE CHANNEL] ❌', chErr.message);
        }

        const embed = new EmbedBuilder()
          .setColor('#2b5cff')
          .setTitle('✅ Licence créée')
          .addFields(
            { name: '👤 Utilisateur', value: `<@${userId}>`, inline: true },
            { name: '🤖 Bot ID', value: `\`${botId}\``, inline: true },
            { name: '⏱️ Durée', value: duration === 'lifetime' ? '♾️ Lifetime' : duration, inline: true },
            { name: '🔑 Clé', value: `\`\`\`${licenseKey}\`\`\``, inline: false },
            { name: '📢 Salon', value: channel ? `${channel}` : '❌ Échec création salon', inline: false }
          )
          .setTimestamp()
          .setFooter({ text: "License System" });

        return interaction.editReply({ embeds: [embed] });
      } catch (error) {
        console.error('[CREATE LICENSE MODAL] ❌', error);
        return interaction.editReply({ content: `❌ Erreur: ${error.message}` });
      }
    }

    // 🔄 BOUTON OUVERTURE MODAL UPDATE BOT
    if (interaction.isButton() && interaction.customId === 'open_update_modal') {
      if (!ADMIN_IDS.includes(interaction.user.id)) {
        return interaction.reply({ content: '⛔ Permission refusée.', ephemeral: true });
      }

      const modal = new ModalBuilder()
        .setCustomId('updatebot_modal')
        .setTitle('Mettre à jour un bot');

      const licenseInput = new TextInputBuilder()
        .setCustomId('license')
        .setLabel('Clé de licence (GS-XXXX-XXXX-XXXX)')
        .setStyle(TextInputStyle.Short)
        .setRequired(true)
        .setPlaceholder('GS-ABCD-1234-EFGH');

      const tokenInput = new TextInputBuilder()
        .setCustomId('token')
        .setLabel('Token du bot Discord')
        .setStyle(TextInputStyle.Short)
        .setRequired(true)
        .setPlaceholder('MTIz...');

      modal.addComponents(
        new ActionRowBuilder().addComponents(licenseInput),
        new ActionRowBuilder().addComponents(tokenInput)
      );

      return interaction.showModal(modal);
    }

    // 📩 TRAITEMENT DU MODAL UPDATE BOT
    if (interaction.isModalSubmit() && interaction.customId === 'updatebot_modal') {
      if (!ADMIN_IDS.includes(interaction.user.id)) {
        return interaction.reply({ content: '⛔ Permission refusée.', ephemeral: true });
      }

      await interaction.deferReply({ ephemeral: true });

      const licenseKey = interaction.fields.getTextInputValue('license').trim();
      const botToken = interaction.fields.getTextInputValue('token').trim();

      try {
        const licenseInfo = await getLicenseInfo(licenseKey);
        if (!licenseInfo) {
          return interaction.editReply({ embeds: [{
            title: '❌ Licence introuvable',
            description: `La licence \`${licenseKey}\` n'existe pas.`,
            color: 0xFF0000,
            footer: { text: "Graph'Studio Deploy System" },
            timestamp: new Date()
          }]});
        }

        const result = await updateBot(licenseKey, { token: botToken });

        if (result.status === 'success') {
          return interaction.editReply({ embeds: [{
            title: '✅ Bot mis à jour',
            description: 'Le bot a été arrêté, mis à jour et redémarré avec succès.',
            color: 0x00C853,
            fields: [
              { name: '🔑 Licence', value: `\`${licenseKey}\``, inline: false },
              { name: '📊 Statut', value: '🟢 En ligne', inline: true },
              { name: '🔄 Mis à jour le', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: false }
            ],
            timestamp: new Date(),
            footer: { text: "Graph'Studio Deploy System" }
          }]});
        } else {
          return interaction.editReply({ embeds: [{
            title: '❌ Échec de la mise à jour',
            description: `\`${result.message}\``,
            color: 0xFF0000,
            footer: { text: "Graph'Studio Deploy System" },
            timestamp: new Date()
          }]});
        }
      } catch (error) {
        console.error('[UPDATE MODAL] ❌', error);
        return interaction.editReply({ content: `❌ Erreur: ${error.message}` });
      }
    }

    // 🗑️ BOUTON OUVERTURE MODAL DELETE BOT
    if (interaction.isButton() && interaction.customId === 'open_deletebot_modal') {
      if (!ADMIN_IDS.includes(interaction.user.id)) {
        return interaction.reply({ content: '⛔ Permission refusée.', ephemeral: true });
      }

      const modal = new ModalBuilder()
        .setCustomId('deletebot_modal')
        .setTitle('Supprimer un bot déployé');

      const licenseInput = new TextInputBuilder()
        .setCustomId('license')
        .setLabel('Clé de licence (GS-XXXX-XXXX-XXXX)')
        .setStyle(TextInputStyle.Short)
        .setRequired(true)
        .setPlaceholder('GS-ABCD-1234-EFGH');

      modal.addComponents(new ActionRowBuilder().addComponents(licenseInput));

      return interaction.showModal(modal);
    }

    // 📩 TRAITEMENT DU MODAL DELETE BOT
    if (interaction.isModalSubmit() && interaction.customId === 'deletebot_modal') {
      if (!ADMIN_IDS.includes(interaction.user.id)) {
        return interaction.reply({ content: '⛔ Permission refusée.', ephemeral: true });
      }

      await interaction.deferReply({ ephemeral: true });

      const licenseKey = interaction.fields.getTextInputValue('license').trim();

      const result = await deleteBot(licenseKey);

      if (result.status === 'success') {
        return interaction.editReply({
          embeds: [{
            title: '🗑️ Bot supprimé',
            description: `Le bot associé à la licence \`${licenseKey}\` a été arrêté et supprimé.`,
            color: 0xFF4444,
            fields: [
              { name: '🔑 Licence', value: `\`${licenseKey}\``, inline: false },
              { name: '📊 Statut', value: '🔴 Supprimé', inline: true },
              { name: '⏰ Supprimé le', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: false }
            ],
            timestamp: new Date(),
            footer: { text: "Graph'Studio Deploy System" }
          }]
        });
      } else {
        return interaction.editReply({
          embeds: [{
            title: '❌ Échec de la suppression',
            description: `\`${result.message}\``,
            color: 0xFF0000,
            footer: { text: "Graph'Studio Deploy System" },
            timestamp: new Date()
          }]
        });
      }
    }

    // 🔑 BOUTONS GESTION LICENCE
    if (interaction.isButton() && interaction.customId.startsWith('license_')) {
      if (!ADMIN_IDS.includes(interaction.user.id)) {
        return interaction.reply({ content: '⛔ Permission refusée.', ephemeral: true });
      }

      const parts = interaction.customId.split('_');
      const action = parts[1]; // deploy, renew, revoke, close
      const licenseKey = parts.slice(2).join('_');

      // 🚀 DÉPLOYER
      if (action === 'deploy') {
        const modal = new ModalBuilder()
          .setCustomId(`license_deploy_modal_${licenseKey}`)
          .setTitle('Déployer le bot');
        modal.addComponents(
          new ActionRowBuilder().addComponents(
            new TextInputBuilder()
              .setCustomId('token')
              .setLabel('Token du bot Discord')
              .setStyle(TextInputStyle.Short)
              .setRequired(true)
              .setPlaceholder('MTIz...')
          )
        );
        return interaction.showModal(modal);
      }

      // 🔄 RENOUVELER
      if (action === 'renew') {
        const modal = new ModalBuilder()
          .setCustomId(`license_renew_modal_${licenseKey}`)
          .setTitle('Renouveler la licence');
        modal.addComponents(
          new ActionRowBuilder().addComponents(
            new TextInputBuilder()
              .setCustomId('duration')
              .setLabel('Durée (1m, 2m, 6m, lifetime)')
              .setStyle(TextInputStyle.Short)
              .setRequired(true)
              .setPlaceholder('1m')
          )
        );
        return interaction.showModal(modal);
      }

      // 🗑️ RÉVOQUER
      if (action === 'revoke') {
        await interaction.deferReply({ ephemeral: true });
        await deleteBot(licenseKey);

        await interaction.channel.permissionOverwrites.set([
          { id: interaction.guild.roles.everyone.id, deny: ['ViewChannel'] }
        ]);
        await interaction.channel.setName(`revoked-${interaction.channel.name}`.slice(0, 100));

        return interaction.editReply({ embeds: [{
          title: '🗑️ Licence révoquée',
          description: `La licence \`${licenseKey}\` a été révoquée et le bot supprimé.`,
          color: 0xFF4444,
          timestamp: new Date(),
          footer: { text: "Graph'Studio License System" }
        }]});
      }

      // 🔒 FERMER SALON
      if (action === 'close') {
        await interaction.reply({ content: '🔒 Salon fermé.', ephemeral: true });
        await interaction.channel.delete().catch(() => {});
        return;
      }
    }

    // 📩 MODAL DÉPLOYER DEPUIS SALON LICENCE
    if (interaction.isModalSubmit() && interaction.customId.startsWith('license_deploy_modal_')) {
      const licenseKey = interaction.customId.replace('license_deploy_modal_', '');
      await interaction.deferReply({ ephemeral: true });
      const token = interaction.fields.getTextInputValue('token').trim();
      const alreadyUsed = await isLicenseUsed(licenseKey);
      const result = alreadyUsed
        ? await updateBot(licenseKey, { token, deployedBy: interaction.user.id })
        : await deployBot(licenseKey, { token, deployedBy: interaction.user.id });

      if (result.status === 'success') {
        await interaction.channel.send({ embeds: [{
          title: '✅ Bot déployé',
          description: 'Le bot est maintenant en ligne !',
          color: 0x00C853,
          fields: [{ name: '📊 Statut', value: '🟢 En ligne', inline: true }],
          timestamp: new Date(),
          footer: { text: "Graph'Studio License System" }
        }]});
        return interaction.editReply({ content: '✅ Déployé avec succès.' });
      } else {
        return interaction.editReply({ content: `❌ ${result.message}` });
      }
    }

    // 📩 MODAL RENOUVELER DEPUIS SALON LICENCE
    if (interaction.isModalSubmit() && interaction.customId.startsWith('license_renew_modal_')) {
      const licenseKey = interaction.customId.replace('license_renew_modal_', '');
      await interaction.deferReply({ ephemeral: true });
      const duration = interaction.fields.getTextInputValue('duration').trim().toLowerCase();
      const durationMap = { '1m': 30, '2m': 60, '6m': 180, 'lifetime': 36500 };
      const durationDays = durationMap[duration];
      if (!durationDays) return interaction.editReply({ content: '❌ Durée invalide.' });

      const licenses = readLicenses();
      const idx = licenses.findIndex(l => l.licenseKey === licenseKey);
      if (idx === -1) return interaction.editReply({ content: '❌ Licence introuvable.' });

      const now = Date.now();
      const current = licenses[idx].expiresAt || now;
      licenses[idx].expiresAt = durationDays >= 36500 ? null : Math.max(current, now) + durationDays * 24 * 60 * 60 * 1000;
      writeLicensesData(licenses);

      const expireText = licenses[idx].expiresAt
        ? `<t:${Math.floor(licenses[idx].expiresAt / 1000)}:F> (<t:${Math.floor(licenses[idx].expiresAt / 1000)}:R>)`
        : '♾️ Lifetime';

      await interaction.channel.send({ embeds: [{
        title: '🔄 Licence renouvelée',
        description: `La licence a été renouvelée de **${duration === 'lifetime' ? 'Lifetime' : duration}**.`,
        color: 0x2B5CFF,
        fields: [{ name: '📅 Nouvelle expiration', value: expireText, inline: false }],
        timestamp: new Date(),
        footer: { text: "Graph'Studio License System" }
      }]});
      return interaction.editReply({ content: '✅ Renouvelée.' });
    }

    // ⚙️ MENU "GÉRER LES OPTIONS"
    if (interaction.isStringSelectMenu() && interaction.customId === 'ticket_options_action') {
      if (!interaction.member.permissions.has('Administrator')) {
        return interaction.reply({ content: '⛔ Permission refusée.', ephemeral: true });
      }

      const selected = interaction.values[0];

      // Ajouter une option → modal nom/label
      if (selected === 'add_option') {
        const modal = new ModalBuilder()
          .setCustomId('ticket_new_option_modal')
          .setTitle('Nouvelle option de ticket');
        modal.addComponents(
          new ActionRowBuilder().addComponents(
            new TextInputBuilder().setCustomId('opt_label').setLabel('Nom affiché (ex: Support)').setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder('Support')
          )
        );
        return interaction.showModal(modal);
      }

      // Éditer une option existante
      if (selected.startsWith('edit_opt_')) {
        const optValue = selected.replace('edit_opt_', '');
        const cfg = getGuildConfig(interaction.guild.id);
        const opt = cfg.ticket.options?.find(o => o.value === optValue);
        if (!opt) return interaction.reply({ content: '❌ Option introuvable.', ephemeral: true });

        return interaction.update({
          embeds: [buildOptionEmbed(opt)],
          components: buildOptionEditMenu(optValue)
        });
      }
    }

    // ⚙️ BOUTON AJOUTER UNE OPTION (ancien handler bouton — gardé pour compatibilité)
    if (interaction.isButton() && interaction.customId === 'ticket_add_option_btn') {
      if (!interaction.member.permissions.has('Administrator')) {
        return interaction.reply({ content: '⛔ Permission refusée.', ephemeral: true });
      }
      const modal = new ModalBuilder()
        .setCustomId('ticket_new_option_modal')
        .setTitle('Nouvelle option de ticket');
      modal.addComponents(
        new ActionRowBuilder().addComponents(
          new TextInputBuilder().setCustomId('opt_label').setLabel('Nom affiché (ex: Support)').setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder('Support')
        )
      );
      return interaction.showModal(modal);
    }

    // 📩 MODAL NOUVELLE OPTION → crée l'option et affiche son embed
    if (interaction.isModalSubmit() && interaction.customId === 'ticket_new_option_modal') {
      if (!interaction.member.permissions.has('Administrator')) {
        return interaction.reply({ content: '⛔ Permission refusée.', ephemeral: true });
      }
      const optLabel = interaction.fields.getTextInputValue('opt_label').trim();
      // Génère automatiquement l'identifiant à partir du nom
      const optValue = optLabel.toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // Retire les accents
        .replace(/[^a-z0-9]+/g, '-') // Remplace les caractères spéciaux par des tirets
        .replace(/^-+|-+$/g, ''); // Retire les tirets au début et à la fin
      
      const cfg = getGuildConfig(interaction.guild.id);
      if (!cfg.ticket.options) cfg.ticket.options = [];

      if (cfg.ticket.options.find(o => o.value === optValue)) {
        return interaction.reply({ content: `❌ Une option avec cet identifiant existe déjà: \`${optValue}\`\nEssaie un nom différent.`, ephemeral: true });
      }

      const newOpt = {
        value: optValue,
        label: optLabel,
        emoji: null,
        buttonText: 'Ouvrir un ticket',
        description: 'Aucune description',
        logsChannelId: null,
        mentionRoles: [],
        openMessage: 'Merci d\'avoir contacté le support\nDécrivez votre problème puis attendez de recevoir une réponse',
        accessRoles: [],
        categoryId: null
      };
      cfg.ticket.options.push(newOpt);
      saveGuildConfig(interaction.guild.id, cfg);

      // Envoie l'ID en message texte (pour pouvoir le copier)
      await interaction.reply({
        content: `✅ **Option créée avec succès!**\n\n📋 **Identifiant généré:** \`${optValue}\`\n💡 Tu peux copier cet identifiant pour l'utiliser dans d'autres commandes.`,
        ephemeral: true
      });

      // Envoie l'embed de configuration dans le canal
      return interaction.channel.send({
        embeds: [buildOptionEmbed(newOpt)],
        components: buildOptionEditMenu(optValue)
      });
    }

    // ✏️ BOUTON ÉDITER UNE OPTION EXISTANTE
    if (interaction.isButton() && interaction.customId.startsWith('ticket_edit_option_')) {
      if (!interaction.member.permissions.has('Administrator')) {
        return interaction.reply({ content: '⛔ Permission refusée.', ephemeral: true });
      }
      const optValue = interaction.customId.replace('ticket_edit_option_', '');
      const cfg = getGuildConfig(interaction.guild.id);
      const opt = cfg.ticket.options?.find(o => o.value === optValue);
      if (!opt) return interaction.reply({ content: '❌ Option introuvable.', ephemeral: true });

      return interaction.update({
        embeds: [buildOptionEmbed(opt)],
        components: buildOptionEditMenu(optValue)
      });
    }

    // 🔙 BOUTON RETOUR → revient au panel principal
    if (interaction.isButton() && interaction.customId === 'ticket_opt_back') {
      if (!interaction.member.permissions.has('Administrator')) {
        return interaction.reply({ content: '⛔ Permission refusée.', ephemeral: true });
      }
      const cfg = getGuildConfig(interaction.guild.id);
      return interaction.update({
        embeds: [buildTicketConfigEmbed(cfg)],
        components: buildMainComponents(cfg)
      });
    }

    // 🗑️ BOUTON SUPPRIMER UNE OPTION
    if (interaction.isButton() && interaction.customId.startsWith('ticket_opt_delete_')) {
      if (!interaction.member.permissions.has('Administrator')) {
        return interaction.reply({ content: '⛔ Permission refusée.', ephemeral: true });
      }
      const optValue = interaction.customId.replace('ticket_opt_delete_', '');
      const cfg = getGuildConfig(interaction.guild.id);
      cfg.ticket.options = (cfg.ticket.options || []).filter(o => o.value !== optValue);
      saveGuildConfig(interaction.guild.id, cfg);

      return interaction.update({
        embeds: [buildTicketConfigEmbed(cfg)],
        components: buildMainComponents(cfg)
      });
    }

    // ✏️ MENU ÉDITION D'UNE OPTION → ouvre modal selon le champ choisi
    if (interaction.isStringSelectMenu() && interaction.customId.startsWith('ticket_opt_edit_')) {
      if (!interaction.member.permissions.has('Administrator')) {
        return interaction.reply({ content: '⛔ Permission refusée.', ephemeral: true });
      }
      const optValue = interaction.customId.replace('ticket_opt_edit_', '');
      const field = interaction.values[0];

      const fieldConfig = {
        opt_category:  { title: 'Catégorie du ticket', label: 'ID de la catégorie Discord', placeholder: 'ID de la catégorie' },
        opt_emoji:     { title: 'Emoji de l\'option', label: 'Emoji (ex: 📌)', placeholder: '📌' },
        opt_text:      { title: 'Texte du bouton', label: 'Texte affiché sur le bouton', placeholder: 'Ouvrir un ticket' },
        opt_desc:      { title: 'Description', label: 'Description (visible dans le sélecteur)', placeholder: 'Aide générale' },
        opt_logs:      { title: 'Salon de logs', label: 'ID du salon de logs', placeholder: 'ID du salon' },
        opt_mention:   { title: 'Rôles mentionnés', label: 'IDs des rôles (séparés par virgule)', placeholder: '123456, 789012' },
        opt_message:   { title: 'Message d\'ouverture', label: 'Message envoyé à l\'ouverture du ticket', placeholder: 'Merci d\'avoir contacté le support...' },
        opt_access:    { title: 'Rôles ayant accès', label: 'IDs des rôles (séparés par virgule)', placeholder: '123456, 789012' }
      };

      const fc = fieldConfig[field];
      if (!fc) return interaction.reply({ content: '❌ Champ inconnu.', ephemeral: true });

      const isLong = field === 'opt_message';
      const modal = new ModalBuilder()
        .setCustomId(`ticket_opt_field_modal_${optValue}_${field}`)
        .setTitle(fc.title);
      modal.addComponents(
        new ActionRowBuilder().addComponents(
          new TextInputBuilder()
            .setCustomId('value')
            .setLabel(fc.label)
            .setStyle(isLong ? TextInputStyle.Paragraph : TextInputStyle.Short)
            .setRequired(true)
            .setPlaceholder(fc.placeholder)
        )
      );
      return interaction.showModal(modal);
    }

    // 📩 MODAL ÉDITION CHAMP OPTION → sauvegarde et rafraîchit
    if (interaction.isModalSubmit() && interaction.customId.startsWith('ticket_opt_field_modal_')) {
      if (!interaction.member.permissions.has('Administrator')) {
        return interaction.reply({ content: '⛔ Permission refusée.', ephemeral: true });
      }
      const parts = interaction.customId.replace('ticket_opt_field_modal_', '').split('_');
      // field est le dernier segment (opt_category → "opt" + "category")
      const field = parts.slice(-2).join('_'); // ex: opt_category
      const optValue = parts.slice(0, -2).join('_');

      const value = interaction.fields.getTextInputValue('value').trim();
      const cfg = getGuildConfig(interaction.guild.id);
      const optIdx = cfg.ticket.options?.findIndex(o => o.value === optValue);
      if (optIdx === -1 || optIdx === undefined) return interaction.reply({ content: '❌ Option introuvable.', ephemeral: true });

      const opt = cfg.ticket.options[optIdx];
      const extractId = (s) => s.replace(/[<#@&>]/g, '').trim();

      if (field === 'opt_category') opt.categoryId = extractId(value);
      else if (field === 'opt_emoji') opt.emoji = value;
      else if (field === 'opt_text') opt.buttonText = value;
      else if (field === 'opt_desc') opt.description = value;
      else if (field === 'opt_logs') opt.logsChannelId = extractId(value);
      else if (field === 'opt_mention') opt.mentionRoles = value.split(',').map(s => extractId(s)).filter(Boolean);
      else if (field === 'opt_message') opt.openMessage = value;
      else if (field === 'opt_access') opt.accessRoles = value.split(',').map(s => extractId(s)).filter(Boolean);

      cfg.ticket.options[optIdx] = opt;
      saveGuildConfig(interaction.guild.id, cfg);

      return interaction.update({
        embeds: [buildOptionEmbed(opt)],
        components: buildOptionEditMenu(optValue)
      });
    }

    // ⚙️ MENU CONFIG TICKET (toggles + paramètres globaux)
    if (interaction.isStringSelectMenu() && interaction.customId === 'ticket_config_action') {
      if (!interaction.member.permissions.has('Administrator')) {
        return interaction.reply({ content: '⛔ Permission refusée.', ephemeral: true });
      }

      const action = interaction.values[0];
      const cfg = getGuildConfig(interaction.guild.id);

      const toggleMap = {
        toggle_claim:         'claimEnabled',
        toggle_autoclaim:     'autoclaim',
        toggle_autodelete:    'autoDelete',
        toggle_close_on_leave:'closeOnLeave',
        toggle_claim_button:  'claimButton',
        toggle_close_button:  'closeButton',
        toggle_transcript_dm: 'transcriptDM'
      };

      if (toggleMap[action]) {
        cfg.ticket[toggleMap[action]] = !cfg.ticket[toggleMap[action]];
        saveGuildConfig(interaction.guild.id, cfg);
        return interaction.update({
          embeds: [buildTicketConfigEmbed(cfg)],
          components: buildMainComponents(cfg)
        });
      }

      if (action === 'send_panel') {
        if (!cfg.ticket.panelChannelId) return interaction.reply({ content: '❌ Aucun salon configuré.', ephemeral: true });
        if (!cfg.ticket.options?.length) return interaction.reply({ content: '❌ Aucune option configurée.', ephemeral: true });
        const ch = interaction.guild.channels.cache.get(cfg.ticket.panelChannelId);
        if (!ch) return interaction.reply({ content: '❌ Salon introuvable.', ephemeral: true });
        await ch.send(buildPanel(interaction.guild.id));
        return interaction.reply({ content: `✅ Panel envoyé dans ${ch}.`, ephemeral: true });
      }

      // Paramètres via modal
      const modalMap = {
        set_channel:         { title: 'Salon du panel', label: 'ID ou mention du salon', placeholder: '#ticket-panel' },
        set_staff_role:      { title: 'Rôle staff', label: 'ID ou mention du rôle', placeholder: '@Staff' },
        set_category:        { title: 'Catégorie par défaut', label: 'ID de la catégorie', placeholder: 'ID catégorie' },
        set_max:             { title: 'Max tickets par personne', label: 'Nombre (ex: 1)', placeholder: '1' },
        set_forbidden_roles: { title: 'Rôles interdits', label: 'IDs séparés par virgule', placeholder: '123456, 789012' }
      };

      const mc = modalMap[action];
      if (!mc) return interaction.reply({ content: '❌ Action inconnue.', ephemeral: true });

      const modal = new ModalBuilder().setCustomId(`ticket_global_modal_${action}`).setTitle(mc.title);
      modal.addComponents(
        new ActionRowBuilder().addComponents(
          new TextInputBuilder().setCustomId('value').setLabel(mc.label).setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder(mc.placeholder)
        )
      );
      return interaction.showModal(modal);
    }

    // 📩 MODAL PARAMÈTRES GLOBAUX
    if (interaction.isModalSubmit() && interaction.customId.startsWith('ticket_global_modal_')) {
      if (!interaction.member.permissions.has('Administrator')) {
        return interaction.reply({ content: '⛔ Permission refusée.', ephemeral: true });
      }
      const action = interaction.customId.replace('ticket_global_modal_', '');
      const value = interaction.fields.getTextInputValue('value').trim();
      const cfg = getGuildConfig(interaction.guild.id);
      const extractId = (s) => s.replace(/[<#@&>]/g, '').trim();

      if (action === 'set_channel') cfg.ticket.panelChannelId = extractId(value);
      else if (action === 'set_staff_role') cfg.ticket.staffRoleId = extractId(value);
      else if (action === 'set_category') cfg.ticket.categoryId = extractId(value);
      else if (action === 'set_max') { const n = parseInt(value); if (!isNaN(n) && n >= 1) cfg.ticket.maxOpenPerUser = n; }
      else if (action === 'set_forbidden_roles') cfg.ticket.forbiddenRoles = value.split(',').map(s => extractId(s)).filter(Boolean);

      saveGuildConfig(interaction.guild.id, cfg);
      return interaction.update({
        embeds: [buildTicketConfigEmbed(cfg)],
        components: buildMainComponents(cfg)
      });
    }

    // ✅ BOUTON VALIDER → envoie le panel
    if (interaction.isButton() && interaction.customId === 'ticket_config_validate') {
      if (!interaction.member.permissions.has('Administrator')) {
        return interaction.reply({ content: '⛔ Permission refusée.', ephemeral: true });
      }
      const cfg = getGuildConfig(interaction.guild.id);

      if (!cfg.ticket.panelChannelId) return interaction.reply({ content: '❌ Aucun salon configuré. Utilise "Modifier le salon du panel" d\'abord.', ephemeral: true });
      if (!cfg.ticket.options?.length) return interaction.reply({ content: '❌ Aucune option configurée. Ajoute des options d\'abord.', ephemeral: true });

      const ch = await interaction.guild.channels.fetch(cfg.ticket.panelChannelId).catch(() => null);
      if (!ch || !ch.isTextBased()) return interaction.reply({ content: '❌ Salon introuvable ou invalide.', ephemeral: true });

      await ch.send(buildPanel(interaction.guild.id));

      return interaction.reply({ content: `✅ Panel de ticket envoyé dans ${ch} !`, ephemeral: true });
    }

    // 🎫 CREATION TICKET
    if (interaction.isStringSelectMenu() && interaction.customId === 'ticket_create_select') {
      await interaction.deferReply({ ephemeral: true });

      const cfg = getGuildConfig(interaction.guild.id);
      const selected = cfg.ticket.options.find(x => x.value === interaction.values[0]);

      if (!selected) {
        return interaction.editReply({ content: '❌ Option introuvable.' });
      }

      const opened = countOpenTicketsForUser(interaction.guild.id, interaction.user.id);
      if (opened >= (cfg.ticket.maxOpenPerUser || 1)) {
        return interaction.editReply({ content: '❌ Tu as déjà un ticket ouvert.' });
      }

      const overwrites = [
        { id: interaction.guild.roles.everyone.id, deny: [PermissionsBitField.Flags.ViewChannel] },
        { id: interaction.user.id, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ReadMessageHistory] }
      ];

      if (cfg.ticket.staffRoleId) {
        overwrites.push({ id: cfg.ticket.staffRoleId, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ReadMessageHistory, PermissionsBitField.Flags.ManageChannels] });
      }

      // Rôles ayant accès définis sur l'option
      for (const roleId of (selected.accessRoles || [])) {
        overwrites.push({ id: roleId, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ReadMessageHistory] });
      }

      const safeName = interaction.user.username.toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 90);

      const channel = await interaction.guild.channels.create({
        name: safeName,
        type: ChannelType.GuildText,
        parent: selected.categoryId || cfg.ticket.categoryId || null,
        permissionOverwrites: overwrites
      });

      createTicket(interaction.guild.id, channel.id, {
        ownerId: interaction.user.id,
        type: selected.value,
        label: selected.label,
        createdAt: Date.now(),
        claimedBy: null,
        closed: false
      });

      const embed = new EmbedBuilder()
        .setColor('#2b5cff')
        .setTitle('🎫 Ticket ouvert')
        .setDescription(
          (selected.openMessage || 'Merci d\'avoir contacté le support\nDécrivez votre problème puis attendez de recevoir une réponse')
          + `\n\n👤 Créateur: ${interaction.user}\n📂 Catégorie: ${selected.emoji || '•'} ${selected.label}`
        )
        .setTimestamp();

      // Mentions : staff + rôles mentionnés de l'option
      const mentions = [];
      if (cfg.ticket.staffRoleId) mentions.push(`<@&${cfg.ticket.staffRoleId}>`);
      for (const r of (selected.mentionRoles || [])) mentions.push(`<@&${r}>`);
      mentions.push(`${interaction.user}`);

      await channel.send({
        content: mentions.join(' '),
        embeds: [embed],
        components: buildTicketButtons(interaction.guild.id, channel.id)
      });

      return interaction.editReply({ content: `✅ Ticket créé: ${channel}` });
    }

    // 🎯 CLAIM TICKET
    if (interaction.isButton() && interaction.customId === 'ticket_claim') {
      const ticket = getTicket(interaction.guild.id, interaction.channel.id);

      if (!ticket) {
        return interaction.reply({ content: '❌ Ticket introuvable.', ephemeral: true });
      }

      if (ticket.claimedBy) {
        return interaction.reply({ content: '❌ Ticket déjà claim.', ephemeral: true });
      }

      updateTicket(interaction.guild.id, interaction.channel.id, {
        claimedBy: interaction.user.id
      });

      return interaction.reply({
        content: `✅ Ticket claim par ${interaction.user}.`
      });
    }

    // 🔒 CLOSE TICKET
    if (interaction.isButton() && interaction.customId === 'ticket_close') {
      const ticket = getTicket(interaction.guild.id, interaction.channel.id);

      if (!ticket) {
        return interaction.reply({ content: '❌ Ticket introuvable.', ephemeral: true });
      }

      const cfg = getGuildConfig(interaction.guild.id);
      updateTicket(interaction.guild.id, interaction.channel.id, { closed: true });

      await interaction.reply({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setDescription('🔒 Ticket fermé. Suppression dans 5 secondes...')
          .setFooter({ text: `Par ${interaction.user.tag}` }).setTimestamp()
      ]});

      // 📋 Transcript MP
      if (cfg.ticket?.transcriptDM && ticket.ownerId) {
        try {
          const messages = await interaction.channel.messages.fetch({ limit: 100 });
          const sorted = [...messages.values()].reverse();
          
          // Génère le HTML
          let html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Transcript - ${interaction.channel.name}</title>
  <style>
    body { background: #36393f; color: #dcddde; font-family: 'Whitney', 'Helvetica Neue', Helvetica, Arial, sans-serif; margin: 0; padding: 20px; }
    .container { max-width: 800px; margin: 0 auto; background: #2f3136; border-radius: 8px; padding: 20px; }
    .header { border-bottom: 1px solid #202225; padding-bottom: 15px; margin-bottom: 20px; }
    .header h1 { margin: 0; color: #fff; font-size: 24px; }
    .header p { margin: 5px 0 0 0; color: #b9bbbe; font-size: 14px; }
    .message { display: flex; margin-bottom: 15px; }
    .avatar { width: 40px; height: 40px; border-radius: 50%; margin-right: 15px; flex-shrink: 0; }
    .content { flex: 1; }
    .author { font-weight: 600; color: #fff; margin-bottom: 2px; }
    .author .bot { background: #5865f2; color: #fff; font-size: 10px; padding: 2px 4px; border-radius: 3px; margin-left: 5px; }
    .timestamp { color: #72767d; font-size: 12px; margin-left: 5px; }
    .text { color: #dcddde; word-wrap: break-word; }
    .embed { background: #2f3136; border-left: 4px solid #5865f2; padding: 10px; margin-top: 5px; border-radius: 4px; }
    .attachment { color: #00aff4; margin-top: 5px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>📋 Transcript de ticket</h1>
      <p><strong>Serveur:</strong> ${interaction.guild.name}</p>
      <p><strong>Ticket:</strong> #${interaction.channel.name}</p>
      <p><strong>Fermé par:</strong> ${interaction.user.tag}</p>
      <p><strong>Date:</strong> ${new Date().toLocaleString('fr-FR')}</p>
    </div>
`;

          for (const msg of sorted) {
            const avatarUrl = msg.author.displayAvatarURL({ size: 128 });
            const botBadge = msg.author.bot ? '<span class="bot">BOT</span>' : '';
            const timestamp = new Date(msg.createdTimestamp).toLocaleString('fr-FR', { hour: '2-digit', minute: '2-digit' });
            
            html += `    <div class="message">
      <img class="avatar" src="${avatarUrl}" alt="${msg.author.username}">
      <div class="content">
        <div class="author">${msg.author.username}${botBadge} <span class="timestamp">${timestamp}</span></div>
        <div class="text">${msg.content.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>') || '<em>[Aucun contenu texte]</em>'}</div>`;
            
            if (msg.embeds.length > 0) {
              html += `        <div class="embed">[Embed présent]</div>`;
            }
            
            if (msg.attachments.size > 0) {
              for (const att of msg.attachments.values()) {
                html += `        <div class="attachment">📎 <a href="${att.url}" style="color: #00aff4;">${att.name}</a></div>`;
              }
            }
            
            html += `      </div>
    </div>
`;
          }

          html += `  </div>
</body>
</html>`;

          const owner = await interaction.client.users.fetch(ticket.ownerId).catch(() => null);
          if (owner) {
            await owner.send({ 
              content: `📋 **Transcript de votre ticket**\n**Serveur:** ${interaction.guild.name}\n**Ticket:** #${interaction.channel.name}\n**Fermé par:** ${interaction.user.tag}`,
              files: [{ attachment: Buffer.from(html, 'utf-8'), name: `transcript-${interaction.channel.name}.html` }] 
            }).catch(() => {});
          }

          // 📋 Log dans le salon de logs ticket
          const logChannelId = cfg.logs?.ticket;
          if (logChannelId) {
            const logChannel = await interaction.guild.channels.fetch(logChannelId).catch(() => null);
            if (logChannel && logChannel.isTextBased()) {
              await logChannel.send({
                embeds: [new EmbedBuilder()
                  .setColor(0xFF0000)
                  .setTitle('🔒 Ticket fermé')
                  .addFields(
                    { name: '🎫 Ticket', value: `#${interaction.channel.name}`, inline: true },
                    { name: '👤 Créateur', value: `<@${ticket.ownerId}>`, inline: true },
                    { name: '🔨 Fermé par', value: `${interaction.user}`, inline: true },
                    { name: '📂 Catégorie', value: ticket.label || 'N/A', inline: true },
                    { name: '📅 Date', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: false }
                  )
                  .setTimestamp()
                ],
                files: [{ attachment: Buffer.from(html, 'utf-8'), name: `transcript-${interaction.channel.name}.html` }]
              }).catch(() => {});
            }
          }
        } catch {}
      }

      setTimeout(() => interaction.channel.delete().catch(() => {}), 5000);
    }

    // 🔐 CAPTCHA — bouton "Vérifier"
    if (interaction.isButton() && interaction.customId === 'captcha_start') {
      const cfg = getGuildConfig(interaction.guild.id);
      if (!cfg.captcha?.enabled) return interaction.reply({ content: '❌ Le captcha n\'est pas activé.', ephemeral: true });

      // Génère un code aléatoire 6 caractères
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      const code = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');

      const modal = new ModalBuilder()
        .setCustomId(`captcha_verify_${code}`)
        .setTitle('Vérification humaine');

      modal.addComponents(
        new ActionRowBuilder().addComponents(
          new TextInputBuilder()
            .setCustomId('captcha_input')
            .setLabel(`Entrez le code : ${code}`)
            .setStyle(TextInputStyle.Short)
            .setRequired(true)
            .setPlaceholder('Ex: AB3X7K')
        )
      );

      return interaction.showModal(modal);
    }

    // 📩 CAPTCHA — soumission du modal
    if (interaction.isModalSubmit() && interaction.customId.startsWith('captcha_verify_')) {
      const expectedCode = interaction.customId.replace('captcha_verify_', '');
      const inputCode = interaction.fields.getTextInputValue('captcha_input').trim().toUpperCase();
      const cfg = getGuildConfig(interaction.guild.id);

      if (inputCode !== expectedCode) {
        return interaction.reply({ embeds: [
          new EmbedBuilder().setColor(0xFF0000)
            .setDescription('❌ Code incorrect. Réessaie en cliquant à nouveau sur le bouton.')
        ], ephemeral: true });
      }

      // Donne le rôle vérifié
      const role = interaction.guild.roles.cache.get(cfg.captcha.verifiedRoleId);
      if (!role) {
        return interaction.reply({ content: '❌ Rôle de vérification introuvable. Contacte un admin.', ephemeral: true });
      }

      await interaction.member.roles.add(role).catch(() => {});

      return interaction.reply({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setDescription(`✅ Vérification réussie ! Le rôle ${role} t'a été attribué.`)
      ], ephemeral: true });
    }

    // 📝 EMBED BUILDER — boutons send/cancel
    if (interaction.isButton() && interaction.customId.startsWith('embed_send_')) {
      const msgId = interaction.customId.replace('embed_send_', '');
      const preview = global.embedPreviews?.[msgId];
      if (!preview) return interaction.reply({ content: '❌ Session expirée. Relance `+embed`.', ephemeral: true });
      if (preview.authorId !== interaction.user.id) return interaction.reply({ content: '⛔ Ce n\'est pas ton embed.', ephemeral: true });

      const buildEmbed = (p) => {
        const e = new EmbedBuilder().setColor(p.color);
        if (p.title) e.setTitle(p.title);
        if (p.url) e.setURL(p.url);
        if (p.description) e.setDescription(p.description);
        if (p.author) e.setAuthor({ name: p.author });
        if (p.footer) e.setFooter({ text: p.footer });
        if (p.image) e.setImage(p.image);
        if (p.thumbnail) e.setThumbnail(p.thumbnail);
        if (p.timestamp) e.setTimestamp();
        if (p.fields?.length) e.addFields(p.fields);
        return e;
      };

      const ch = interaction.guild.channels.cache.get(preview.channelId) || interaction.channel;
      const sendPayload = { embeds: [buildEmbed(preview)] };

      // Ajoute le message texte si défini
      if (preview.extraMessage) sendPayload.content = preview.extraMessage;

      // Ajoute les boutons URL si définis
      if (preview.urlButtons?.length) {
        const urlRow = new ActionRowBuilder().addComponents(
          preview.urlButtons.map(b => new ButtonBuilder().setLabel(b.label).setURL(b.url).setStyle(ButtonStyle.Link))
        );
        sendPayload.components = [urlRow];
      }

      await ch.send(sendPayload);
      delete global.embedPreviews[msgId];
      return interaction.update({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription(`✅ Embed envoyé dans <#${ch.id}> !`)], components: [] });
    }

    if (interaction.isButton() && interaction.customId.startsWith('embed_cancel_')) {
      const msgId = interaction.customId.replace('embed_cancel_', '');
      const preview = global.embedPreviews?.[msgId];
      if (!preview) return interaction.reply({ content: '❌ Session expirée.', ephemeral: true });
      if (preview.authorId !== interaction.user.id) return interaction.reply({ content: '⛔ Ce n\'est pas ton embed.', ephemeral: true });
      delete global.embedPreviews[msgId];
      return interaction.update({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Embed annulé.')], components: [] });
    }

    // 📝 EMBED BUILDER — select menu
    if (interaction.isStringSelectMenu() && interaction.customId.startsWith('embed_select_')) {
      const msgId = interaction.customId.replace('embed_select_', '');
      const preview = global.embedPreviews?.[msgId];
      if (!preview) return interaction.reply({ content: '❌ Session expirée. Relance `+embed`.', ephemeral: true });
      if (preview.authorId !== interaction.user.id) return interaction.reply({ content: '⛔ Ce n\'est pas ton embed.', ephemeral: true });

      const action = interaction.values[0];

      // Timestamp toggle (pas de modal)
      if (action === 'timestamp') {
        preview.timestamp = !preview.timestamp;
        const buildEmbed = (p) => {
          const e = new EmbedBuilder().setColor(p.color);
          if (p.title) e.setTitle(p.title);
          if (p.url) e.setURL(p.url);
          if (p.description) e.setDescription(p.description);
          if (p.author) e.setAuthor({ name: p.author });
          if (p.footer) e.setFooter({ text: p.footer });
          if (p.image) e.setImage(p.image);
          if (p.thumbnail) e.setThumbnail(p.thumbnail);
          if (p.timestamp) e.setTimestamp();
          if (p.fields?.length) e.addFields(p.fields);
          return e;
        };
        const buildComponents = (id) => {
          const select = new StringSelectMenuBuilder()
            .setCustomId(`embed_select_${id}`)
            .setPlaceholder('Clique ici pour modifier l\'embed')
            .addOptions([
              { label: 'Modifier le titre',         value: 'title',       emoji: '✏️' },
              { label: 'Modifier la description',   value: 'desc',        emoji: '💬' },
              { label: 'Ajouter un Field',          value: 'add_field',   emoji: '➕' },
              { label: 'Retirer un Field',          value: 'del_field',   emoji: '➖' },
              { label: 'Modifier le thumbnail',     value: 'thumb',       emoji: '🏷️' },
              { label: 'Modifier l\'image',         value: 'image',       emoji: '🖼️' },
              { label: 'Modifier la couleur',       value: 'color',       emoji: '🔴' },
              { label: 'Modifier le footer',        value: 'footer',      emoji: '🔻' },
              { label: 'Modifier l\'auteur',        value: 'author',      emoji: '🔶' },
              { label: 'Modifier l\'URL',           value: 'url',         emoji: '➡️' },
              { label: 'Modifier le timestamp',     value: 'timestamp',   emoji: '🕐' },
              { label: 'Copier un embed existant',  value: 'copy',        emoji: '📤' },
              { label: 'Ajouter un message à l\'embed', value: 'extra_msg', emoji: '✍️' },
              { label: 'Ajouter un bouton d\'url', value: 'url_button',  emoji: '📧' },
            ]);
          return [
            new ActionRowBuilder().addComponents(select),
            new ActionRowBuilder().addComponents(
              new ButtonBuilder().setCustomId(`embed_send_${id}`).setLabel('📤 Envoyer').setStyle(ButtonStyle.Success),
              new ButtonBuilder().setCustomId(`embed_cancel_${id}`).setLabel('❌ Annuler').setStyle(ButtonStyle.Danger),
            )
          ];
        };
        return interaction.update({ embeds: [buildEmbed(preview)], components: buildComponents(msgId) });
      }

      // Retirer un field (pas de modal si aucun field)
      if (action === 'del_field') {
        if (!preview.fields?.length) {
          return interaction.reply({ content: '❌ Aucun field à retirer.', ephemeral: true });
        }
        preview.fields.pop();
        const buildEmbed = (p) => {
          const e = new EmbedBuilder().setColor(p.color);
          if (p.title) e.setTitle(p.title);
          if (p.url) e.setURL(p.url);
          if (p.description) e.setDescription(p.description);
          if (p.author) e.setAuthor({ name: p.author });
          if (p.footer) e.setFooter({ text: p.footer });
          if (p.image) e.setImage(p.image);
          if (p.thumbnail) e.setThumbnail(p.thumbnail);
          if (p.timestamp) e.setTimestamp();
          if (p.fields?.length) e.addFields(p.fields);
          return e;
        };
        const buildComponents = (id) => {
          const select = new StringSelectMenuBuilder()
            .setCustomId(`embed_select_${id}`)
            .setPlaceholder('Clique ici pour modifier l\'embed')
            .addOptions([
              { label: 'Modifier le titre',         value: 'title',       emoji: '✏️' },
              { label: 'Modifier la description',   value: 'desc',        emoji: '💬' },
              { label: 'Ajouter un Field',          value: 'add_field',   emoji: '➕' },
              { label: 'Retirer un Field',          value: 'del_field',   emoji: '➖' },
              { label: 'Modifier le thumbnail',     value: 'thumb',       emoji: '🏷️' },
              { label: 'Modifier l\'image',         value: 'image',       emoji: '🖼️' },
              { label: 'Modifier la couleur',       value: 'color',       emoji: '🔴' },
              { label: 'Modifier le footer',        value: 'footer',      emoji: '🔻' },
              { label: 'Modifier l\'auteur',        value: 'author',      emoji: '🔶' },
              { label: 'Modifier l\'URL',           value: 'url',         emoji: '➡️' },
              { label: 'Modifier le timestamp',     value: 'timestamp',   emoji: '🕐' },
              { label: 'Copier un embed existant',  value: 'copy',        emoji: '📤' },
              { label: 'Ajouter un message à l\'embed', value: 'extra_msg', emoji: '✍️' },
              { label: 'Ajouter un bouton d\'url', value: 'url_button',  emoji: '📧' },
            ]);
          return [
            new ActionRowBuilder().addComponents(select),
            new ActionRowBuilder().addComponents(
              new ButtonBuilder().setCustomId(`embed_send_${id}`).setLabel('📤 Envoyer').setStyle(ButtonStyle.Success),
              new ButtonBuilder().setCustomId(`embed_cancel_${id}`).setLabel('❌ Annuler').setStyle(ButtonStyle.Danger),
            )
          ];
        };
        return interaction.update({ embeds: [buildEmbed(preview)], components: buildComponents(msgId) });
      }

      // Copier un embed existant
      if (action === 'copy') {
        const modal = new ModalBuilder().setCustomId(`embed_modal_copy_${msgId}`).setTitle('Copier un embed existant');
        modal.addComponents(
          new ActionRowBuilder().addComponents(
            new TextInputBuilder().setCustomId('embed_input_copy').setLabel('ID du message à copier').setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder('123456789012345678')
          )
        );
        return interaction.showModal(modal);
      }

      // Ajouter un bouton URL
      if (action === 'url_button') {
        const modal = new ModalBuilder().setCustomId(`embed_modal_url_button_${msgId}`).setTitle('Ajouter un bouton URL');
        modal.addComponents(
          new ActionRowBuilder().addComponents(
            new TextInputBuilder().setCustomId('embed_input_btn_label').setLabel('Texte du bouton').setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder('Cliquez ici')
          ),
          new ActionRowBuilder().addComponents(
            new TextInputBuilder().setCustomId('embed_input_btn_url').setLabel('URL du bouton').setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder('https://...')
          )
        );
        return interaction.showModal(modal);
      }

      // Tous les autres → modal
      const modalConfigs = {
        title:     { label: 'Titre',              inputId: 'embed_input_title',     placeholder: 'Titre de l\'embed',      long: false },
        desc:      { label: 'Description',        inputId: 'embed_input_desc',      placeholder: 'Contenu de l\'embed...', long: true  },
        color:     { label: 'Couleur (hex)',       inputId: 'embed_input_color',     placeholder: '#2B5CFF',                long: false },
        footer:    { label: 'Footer',             inputId: 'embed_input_footer',    placeholder: 'Texte du footer',        long: false },
        image:     { label: 'URL Image',          inputId: 'embed_input_image',     placeholder: 'https://...',            long: false },
        thumb:     { label: 'URL Thumbnail',      inputId: 'embed_input_thumb',     placeholder: 'https://...',            long: false },
        author:    { label: 'Auteur',             inputId: 'embed_input_author',    placeholder: 'Nom de l\'auteur',       long: false },
        url:       { label: 'URL du titre',       inputId: 'embed_input_url',       placeholder: 'https://...',            long: false },
        add_field: { label: 'Ajouter un Field',   inputId: 'embed_input_field',     placeholder: 'Titre | Valeur',         long: false },
        extra_msg: { label: 'Message texte',      inputId: 'embed_input_extra_msg', placeholder: 'Texte au-dessus de l\'embed', long: true },
      };

      const mc = modalConfigs[action];
      if (!mc) return;

      const modal = new ModalBuilder().setCustomId(`embed_modal_${action}_${msgId}`).setTitle(mc.label);
      modal.addComponents(
        new ActionRowBuilder().addComponents(
          new TextInputBuilder().setCustomId(mc.inputId).setLabel(mc.label)
            .setStyle(mc.long ? TextInputStyle.Paragraph : TextInputStyle.Short)
            .setRequired(false).setPlaceholder(mc.placeholder)
        )
      );
      return interaction.showModal(modal);
    }

    // 📝 EMBED BUILDER — modals
    if (interaction.isModalSubmit() && interaction.customId.startsWith('embed_modal_')) {
      const withoutPrefix = interaction.customId.replace('embed_modal_', '');
      // action peut contenir des _ (ex: add_field, url_button), msgId est le dernier segment (snowflake)
      const lastUnderscore = withoutPrefix.lastIndexOf('_');
      const action = withoutPrefix.substring(0, lastUnderscore);
      const msgId = withoutPrefix.substring(lastUnderscore + 1);
      const preview = global.embedPreviews?.[msgId];
      if (!preview) return interaction.reply({ content: '❌ Session expirée.', ephemeral: true });

      const buildEmbed = (p) => {
        const e = new EmbedBuilder().setColor(p.color);
        if (p.title) e.setTitle(p.title);
        if (p.url) e.setURL(p.url);
        if (p.description) e.setDescription(p.description);
        if (p.author) e.setAuthor({ name: p.author });
        if (p.footer) e.setFooter({ text: p.footer });
        if (p.image) e.setImage(p.image);
        if (p.thumbnail) e.setThumbnail(p.thumbnail);
        if (p.timestamp) e.setTimestamp();
        if (p.fields?.length) e.addFields(p.fields);
        return e;
      };

      const buildComponents = (id) => {
        const select = new StringSelectMenuBuilder()
          .setCustomId(`embed_select_${id}`)
          .setPlaceholder('Clique ici pour modifier l\'embed')
          .addOptions([
            { label: 'Modifier le titre',         value: 'title',       emoji: '✏️' },
            { label: 'Modifier la description',   value: 'desc',        emoji: '💬' },
            { label: 'Ajouter un Field',          value: 'add_field',   emoji: '➕' },
            { label: 'Retirer un Field',          value: 'del_field',   emoji: '➖' },
            { label: 'Modifier le thumbnail',     value: 'thumb',       emoji: '🏷️' },
            { label: 'Modifier l\'image',         value: 'image',       emoji: '🖼️' },
            { label: 'Modifier la couleur',       value: 'color',       emoji: '🔴' },
            { label: 'Modifier le footer',        value: 'footer',      emoji: '🔻' },
            { label: 'Modifier l\'auteur',        value: 'author',      emoji: '🔶' },
            { label: 'Modifier l\'URL',           value: 'url',         emoji: '➡️' },
            { label: 'Modifier le timestamp',     value: 'timestamp',   emoji: '🕐' },
            { label: 'Copier un embed existant',  value: 'copy',        emoji: '📤' },
            { label: 'Ajouter un message à l\'embed', value: 'extra_msg', emoji: '✍️' },
            { label: 'Ajouter un bouton d\'url', value: 'url_button',  emoji: '📧' },
          ]);
        return [
          new ActionRowBuilder().addComponents(select),
          new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId(`embed_send_${id}`).setLabel('📤 Envoyer').setStyle(ButtonStyle.Success),
            new ButtonBuilder().setCustomId(`embed_cancel_${id}`).setLabel('❌ Annuler').setStyle(ButtonStyle.Danger),
          )
        ];
      };

      if (action === 'title')     preview.title       = interaction.fields.getTextInputValue('embed_input_title').trim() || null;
      else if (action === 'desc') preview.description = interaction.fields.getTextInputValue('embed_input_desc').trim() || null;
      else if (action === 'color') {
        const hex = interaction.fields.getTextInputValue('embed_input_color').trim();
        preview.color = parseInt((hex.startsWith('#') ? hex : `#${hex}`).replace('#', ''), 16) || 0x2B5CFF;
      }
      else if (action === 'footer')    preview.footer    = interaction.fields.getTextInputValue('embed_input_footer').trim() || null;
      else if (action === 'image')     preview.image     = interaction.fields.getTextInputValue('embed_input_image').trim() || null;
      else if (action === 'thumb')     preview.thumbnail = interaction.fields.getTextInputValue('embed_input_thumb').trim() || null;
      else if (action === 'author')    preview.author    = interaction.fields.getTextInputValue('embed_input_author').trim() || null;
      else if (action === 'url')       preview.url       = interaction.fields.getTextInputValue('embed_input_url').trim() || null;
      else if (action === 'extra_msg') preview.extraMessage = interaction.fields.getTextInputValue('embed_input_extra_msg').trim() || null;
      else if (action === 'add_field') {
        const raw = interaction.fields.getTextInputValue('embed_input_field').trim();
        const sep = raw.indexOf('|');
        if (sep !== -1) {
          const name = raw.substring(0, sep).trim();
          const value = raw.substring(sep + 1).trim();
          if (name && value) {
            if (!preview.fields) preview.fields = [];
            if (preview.fields.length < 25) preview.fields.push({ name, value, inline: false });
          }
        }
      }
      else if (action === 'url_button') {
        const label = interaction.fields.getTextInputValue('embed_input_btn_label').trim();
        const url   = interaction.fields.getTextInputValue('embed_input_btn_url').trim();
        if (label && url) {
          if (!preview.urlButtons) preview.urlButtons = [];
          if (preview.urlButtons.length < 5) preview.urlButtons.push({ label, url });
        }
      }
      else if (action === 'copy') {
        const copyMsgId = interaction.fields.getTextInputValue('embed_input_copy').trim();
        const copied = await interaction.channel.messages.fetch(copyMsgId).catch(() => null);
        if (!copied || !copied.embeds?.length) {
          return interaction.reply({ content: '❌ Message introuvable ou sans embed.', ephemeral: true });
        }
        const src = copied.embeds[0];
        if (src.title)       preview.title       = src.title;
        if (src.description) preview.description = src.description;
        if (src.color)       preview.color       = src.color;
        if (src.footer)      preview.footer      = src.footer.text;
        if (src.image)       preview.image       = src.image.url;
        if (src.thumbnail)   preview.thumbnail   = src.thumbnail.url;
        if (src.author)      preview.author      = src.author.name;
        if (src.url)         preview.url         = src.url;
        if (src.fields?.length) preview.fields   = src.fields.map(f => ({ name: f.name, value: f.value, inline: f.inline }));
      }

      try {
        const msg = await interaction.channel.messages.fetch(msgId).catch(() => null);
        if (msg) await msg.edit({ embeds: [buildEmbed(preview)], components: buildComponents(msgId) });
      } catch {}

      return interaction.reply({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('✅ Embed mis à jour.')], ephemeral: true });
    }

    // 🎉 GIVEAWAY — helpers inline
    const gwBuildSetupEmbed = (setup, guild) => {
      const channel = setup.channelId ? guild.channels.cache.get(setup.channelId) : null;
      const formatDur = (ms) => {
        if (!ms) return 'aucune';
        const d = Math.floor(ms / 86400000), h = Math.floor((ms % 86400000) / 3600000);
        const m = Math.floor((ms % 3600000) / 60000), s = Math.floor((ms % 60000) / 1000);
        if (d > 0) return `${d}j ${h}h`; if (h > 0) return `${h}h ${m}m`;
        if (m > 0) return `${m}m ${s}s`; return `${s}s`;
      };
      return new EmbedBuilder().setColor(0x2B5CFF).setTitle('Paramètre du giveaway')
        .addFields(
          { name: 'Gain',    value: setup.prize || 'aucun', inline: true },
          { name: 'Durée',   value: formatDur(setup.duration), inline: true },
          { name: 'Salon',   value: channel ? `<#${channel.id}>` : 'aucun', inline: true },
          { name: 'Emoji',   value: setup.emoji || '🎉', inline: true },
          { name: 'Nombre de gagnants', value: `${setup.winners || 1}`, inline: true }
        ).setFooter({ text: '© SupremeBots' });
    };

    const gwBuildSetupComponents = (setupId) => {
      const select = new StringSelectMenuBuilder()
        .setCustomId(`gw_setup_select_${setupId}`)
        .setPlaceholder('Clique ici pour configurer le giveaway')
        .addOptions([
          { label: 'Modifier le gain',               value: 'prize',    emoji: '🎁' },
          { label: 'Modifier la durée',              value: 'duration', emoji: '🕐' },
          { label: 'Modifier le salon',              value: 'channel',  emoji: '📍' },
          { label: 'Modifier le nombre de gagnants', value: 'winners',  emoji: '1️⃣' },
          { label: 'Modifier l\'emote',              value: 'emoji',    emoji: '🎉' },
        ]);
      return [
        new ActionRowBuilder().addComponents(select),
        new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId(`gw_setup_validate_${setupId}`).setLabel('✅ Valider').setStyle(ButtonStyle.Success)
        )
      ];
    };

    const gwBuildEmbed = (gw) => new EmbedBuilder()
      .setTitle(`Giveaway: ${gw.prize}`)
      .setDescription(`Cliquez sur l'emote ${gw.emoji || '🎉'} pour participer\n*Nombre de gagnants: ${gw.winners}*`)
      .addFields(
        { name: 'Fin du giveaway', value: `<t:${Math.floor(gw.endsAt / 1000)}:R>`, inline: false }
      );

    const gwBuildEndEmbed = (gw, winnerMentions) => new EmbedBuilder()
      .setColor(0xFF0000)
      .setTitle(`${gw.emoji || '🎉'} ${gw.prize} — Terminé`)
      .setDescription(
        `**Gagnant(s):** ${winnerMentions}\n` +
        `**Participants:** ${gw.entries.length}\n` +
        `**Organisé par:** <@${gw.hostId}>`
      )
      .setFooter({ text: 'Giveaway terminé' })
      .setTimestamp();

    const gwBuildRow = (gwId, ended = false) => new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId(`gw_join_${gwId}`).setLabel('🎉').setStyle(ButtonStyle.Primary).setDisabled(ended)
    );

    const gwEnd = async (gwId) => {
      const gw = global.giveaways[gwId];
      if (!gw || gw.ended) return;
      gw.ended = true;
      const ch = await interaction.client.channels.fetch(gw.channelId).catch(() => null);
      if (!ch) return;
      const msg = await ch.messages.fetch(gw.messageId).catch(() => null);
      if (!msg) return;
      const winnerIds = gw.entries.length > 0
        ? [...gw.entries].sort(() => Math.random() - 0.5).slice(0, Math.min(gw.winners, gw.entries.length))
        : [];
      const winnerMentions = winnerIds.length > 0 ? winnerIds.map(id => `<@${id}>`).join(', ') : 'Aucun participant';
      await msg.edit({ embeds: [gwBuildEndEmbed(gw, winnerMentions)], components: [gwBuildRow(gwId, true)] });
      if (winnerIds.length > 0) {
        await ch.send({ content: `Félicitation à ${winnerMentions}, qui remporte le giveaway: <#${gw.channelId}> (Gain: \`${gw.prize}\`)` });
      } else {
        await ch.send({ content: `😔 Personne n'a participé au giveaway **${gw.prize}**.` });
      }
    };

    // 🎉 GIVEAWAY SETUP — select menu configuration
    if (interaction.isStringSelectMenu() && interaction.customId.startsWith('gw_setup_select_')) {
      const setupId = interaction.customId.replace('gw_setup_select_', '');
      const setup = global.giveawaySetups?.[setupId];
      if (!setup || setup.authorId !== interaction.user.id) return interaction.reply({ content: '⛔ Ce n\'est pas ton panneau.', ephemeral: true });

      const field = interaction.values[0];
      const configs = {
        prize:    { title: 'Modifier le gain',               inputId: 'gw_input_prize',    label: 'Nom du gain',              placeholder: 'iPhone 15, Nitro...' },
        duration: { title: 'Modifier la durée',              inputId: 'gw_input_duration', label: 'Durée (ex: 1h, 30m, 2d)', placeholder: '1h' },
        winners:  { title: 'Modifier le nombre de gagnants', inputId: 'gw_input_winners',  label: 'Nombre de gagnants',       placeholder: '1' },
        emoji:    { title: 'Modifier l\'emote',              inputId: 'gw_input_emoji',    label: 'Emoji',                    placeholder: '🎉' },
        channel:  { title: 'Modifier le salon',              inputId: 'gw_input_channel',  label: 'ID ou #salon',             placeholder: '123456789 ou #général' },
      };
      const mc = configs[field];
      if (!mc) return;
      const modal = new ModalBuilder().setCustomId(`gw_setup_modal_${field}_${setupId}`).setTitle(mc.title);
      modal.addComponents(new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId(mc.inputId).setLabel(mc.label).setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder(mc.placeholder)
      ));
      return interaction.showModal(modal);
    }

    // 🎉 GIVEAWAY SETUP — modals
    if (interaction.isModalSubmit() && interaction.customId.startsWith('gw_setup_modal_')) {
      const withoutPrefix = interaction.customId.replace('gw_setup_modal_', '');
      const lastUnderscore = withoutPrefix.lastIndexOf('_');
      const field = withoutPrefix.substring(0, lastUnderscore);
      const setupId = withoutPrefix.substring(lastUnderscore + 1);
      const setup = global.giveawaySetups?.[setupId];
      if (!setup) return interaction.reply({ content: '❌ Session expirée.', ephemeral: true });

      if (field === 'prize')    setup.prize = interaction.fields.getTextInputValue('gw_input_prize').trim();
      else if (field === 'duration') {
        const str = interaction.fields.getTextInputValue('gw_input_duration').trim();
        const match = str.match(/^(\d+)(s|m|h|d)$/i);
        if (!match) return interaction.reply({ content: '❌ Durée invalide. Exemples: `30s`, `5m`, `2h`, `1d`', ephemeral: true });
        const mult = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
        setup.duration = parseInt(match[1]) * mult[match[2].toLowerCase()];
      }
      else if (field === 'winners') {
        const w = parseInt(interaction.fields.getTextInputValue('gw_input_winners').trim());
        if (!w || w < 1) return interaction.reply({ content: '❌ Nombre invalide.', ephemeral: true });
        setup.winners = w;
      }
      else if (field === 'emoji')   setup.emoji = interaction.fields.getTextInputValue('gw_input_emoji').trim();
      else if (field === 'channel') {
        const raw = interaction.fields.getTextInputValue('gw_input_channel').trim().replace(/[<#>]/g, '');
        const ch = interaction.guild.channels.cache.get(raw);
        if (!ch) return interaction.reply({ content: '❌ Salon introuvable.', ephemeral: true });
        setup.channelId = ch.id;
      }

      try {
        const panel = await interaction.channel.messages.fetch(setup.panelId).catch(() => null);
        if (panel) await panel.edit({ embeds: [gwBuildSetupEmbed(setup, interaction.guild)], components: gwBuildSetupComponents(setupId) });
      } catch {}

      return interaction.reply({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('✅ Paramètre mis à jour.')], ephemeral: true });
    }

    // 🎉 GIVEAWAY SETUP — bouton Valider
    if (interaction.isButton() && interaction.customId.startsWith('gw_setup_validate_')) {
      const setupId = interaction.customId.replace('gw_setup_validate_', '');
      const setup = global.giveawaySetups?.[setupId];
      if (!setup || setup.authorId !== interaction.user.id) return interaction.reply({ content: '⛔ Ce n\'est pas ton panneau.', ephemeral: true });
      if (!setup.prize)    return interaction.reply({ content: '❌ Définis le gain avant de valider.', ephemeral: true });
      if (!setup.duration) return interaction.reply({ content: '❌ Définis la durée avant de valider.', ephemeral: true });

      const targetChannel = interaction.guild.channels.cache.get(setup.channelId) || interaction.channel;
      const endsAt = Date.now() + setup.duration;
      const gw = {
        guildId: interaction.guild.id, channelId: targetChannel.id, messageId: null,
        hostId: interaction.user.id, prize: setup.prize, winners: setup.winners,
        emoji: setup.emoji || '🎉', endsAt, entries: [], ended: false, paused: false, timeout: null
      };

      const gwMsg = await targetChannel.send({ embeds: [gwBuildEmbed(gw)], components: [gwBuildRow('tmp')] });
      gw.messageId = gwMsg.id;
      global.giveaways[gwMsg.id] = gw;
      await gwMsg.edit({ components: [gwBuildRow(gwMsg.id)] });
      gw.timeout = setTimeout(() => gwEnd(gwMsg.id), setup.duration);
      delete global.giveawaySetups[setupId];

      try {
        const panel = await interaction.channel.messages.fetch(setup.panelId).catch(() => null);
        if (panel) await panel.edit({ embeds: [new EmbedBuilder().setColor(0x57F287).setTitle('✅ Giveaway lancé !').setDescription(`**${gw.prize}** dans ${targetChannel}`)], components: [] });
      } catch {}

      return interaction.reply({ embeds: [new EmbedBuilder().setColor(0x57F287).setDescription(`✅ Giveaway **${gw.prize}** lancé dans ${targetChannel} !`)], ephemeral: true });
    }

    // 🎉 GIVEAWAY — bouton participation
    if (interaction.isButton() && interaction.customId.startsWith('gw_join_')) {
      const gwId = interaction.customId.replace('gw_join_', '');
      const gw = global.giveaways?.[gwId];

      if (!gw || gw.ended) return interaction.reply({ content: '❌ Ce giveaway est terminé.', ephemeral: true });
      if (gw.paused) return interaction.reply({ content: '⏸️ Ce giveaway est en pause.', ephemeral: true });

      if (gw.entries.includes(interaction.user.id)) {
        gw.entries = gw.entries.filter(id => id !== interaction.user.id);
        await interaction.message.edit({ embeds: [gwBuildEmbed(gw)] }).catch(() => {});
        return interaction.reply({ content: '✅ Tu t\'es retiré du giveaway.', ephemeral: true });
      }

      gw.entries.push(interaction.user.id);
      await interaction.message.edit({ embeds: [gwBuildEmbed(gw)] }).catch(() => {});
      return interaction.reply({ content: '🎉 Tu participes au giveaway !', ephemeral: true });
    }

    // 🎉 GIVEAWAY — bouton info 😊
    if (interaction.isButton() && interaction.customId.startsWith('gw_info_')) {
      const gwId = interaction.customId.replace('gw_info_', '');
      const gw = global.giveaways?.[gwId];
      if (!gw) return interaction.reply({ content: '❌ Giveaway introuvable.', ephemeral: true });
      const participating = gw.entries.includes(interaction.user.id);
      return interaction.reply({
        content: `**${gw.prize}**\n👥 **${gw.entries.length}** participant(s)\n${participating ? '✅ Tu participes à ce giveaway.' : '❌ Tu ne participes pas à ce giveaway.'}`,
        ephemeral: true
      });
    }

    // 📥 JOIN-EMBED SETUP — select menu
    if (interaction.isStringSelectMenu() && interaction.customId.startsWith('je_select_')) {
      const setupId = interaction.customId.replace('je_select_', '');
      const setup = global.joinEmbedSetups?.[setupId];
      if (!setup || setup.authorId !== interaction.user.id) return interaction.reply({ content: '⛔ Ce n\'est pas ton panneau.', ephemeral: true });

      const field = interaction.values[0];
      const configs = {
        desc:  { title: 'Modifier la description', inputId: 'je_input_desc',  label: 'Description', placeholder: '{user.mention} vient de rejoindre...', long: true },
        title: { title: 'Modifier le titre',        inputId: 'je_input_title', label: 'Titre',       placeholder: 'Bienvenue !',                          long: false },
        color: { title: 'Modifier la couleur',      inputId: 'je_input_color', label: 'Couleur hex', placeholder: '#2B5CFF',                              long: false },
        footer:{ title: 'Modifier le footer',       inputId: 'je_input_footer',label: 'Footer',      placeholder: 'Texte du footer',                      long: false },
        image: { title: 'Modifier l\'image',        inputId: 'je_input_image', label: 'URL Image',   placeholder: 'https://...',                          long: false },
        thumb: { title: 'Modifier le thumbnail',    inputId: 'je_input_thumb', label: 'URL Thumbnail',placeholder: 'https://...',                         long: false },
      };
      const mc = configs[field];
      if (!mc) return;
      const modal = new ModalBuilder().setCustomId(`je_modal_${field}_${setupId}`).setTitle(mc.title);
      modal.addComponents(new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId(mc.inputId).setLabel(mc.label)
          .setStyle(mc.long ? TextInputStyle.Paragraph : TextInputStyle.Short)
          .setRequired(false).setPlaceholder(mc.placeholder)
      ));
      return interaction.showModal(modal);
    }

    // 📥 JOIN-EMBED SETUP — modals
    if (interaction.isModalSubmit() && interaction.customId.startsWith('je_modal_')) {
      const withoutPrefix = interaction.customId.replace('je_modal_', '');
      const lastUnderscore = withoutPrefix.lastIndexOf('_');
      const field = withoutPrefix.substring(0, lastUnderscore);
      const setupId = withoutPrefix.substring(lastUnderscore + 1);
      const setup = global.joinEmbedSetups?.[setupId];
      if (!setup) return interaction.reply({ content: '❌ Session expirée.', ephemeral: true });

      if (field === 'desc')   setup.description = interaction.fields.getTextInputValue('je_input_desc').trim() || setup.description;
      else if (field === 'title')  setup.title  = interaction.fields.getTextInputValue('je_input_title').trim() || null;
      else if (field === 'color') {
        const hex = interaction.fields.getTextInputValue('je_input_color').trim().replace('#', '');
        if (/^[0-9a-fA-F]{6}$/.test(hex)) setup.color = parseInt(hex, 16);
      }
      else if (field === 'footer') setup.footer = interaction.fields.getTextInputValue('je_input_footer').trim() || null;
      else if (field === 'image')  setup.image  = interaction.fields.getTextInputValue('je_input_image').trim() || null;
      else if (field === 'thumb')  setup.thumbnail = interaction.fields.getTextInputValue('je_input_thumb').trim() || null;

      const buildPreviewEmbed = (s) => {
        const e = new EmbedBuilder().setColor(s.color);
        if (s.title) e.setTitle(s.title);
        if (s.description) e.setDescription(s.description);
        if (s.footer) e.setFooter({ text: s.footer });
        if (s.image) e.setImage(s.image);
        if (s.thumbnail) e.setThumbnail(s.thumbnail);
        return e;
      };
      const buildSetupComponents = (id) => {
        const select = new StringSelectMenuBuilder().setCustomId(`je_select_${id}`).setPlaceholder('Clique ici pour modifier l\'embed')
          .addOptions([
            { label: 'Modifier la description', value: 'desc',   emoji: '💬' },
            { label: 'Modifier le titre',        value: 'title',  emoji: '✏️' },
            { label: 'Modifier la couleur',      value: 'color',  emoji: '🎨' },
            { label: 'Modifier le footer',       value: 'footer', emoji: '📌' },
            { label: 'Modifier l\'image',        value: 'image',  emoji: '🖼️' },
            { label: 'Modifier le thumbnail',    value: 'thumb',  emoji: '🏷️' },
          ]);
        return [
          new ActionRowBuilder().addComponents(select),
          new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId(`je_validate_${id}`).setLabel('✅ Valider').setStyle(ButtonStyle.Success),
            new ButtonBuilder().setCustomId(`je_cancel_${id}`).setLabel('❌ Annuler').setStyle(ButtonStyle.Danger),
          )
        ];
      };
      try {
        const panel = await interaction.channel.messages.fetch(setup.panelId).catch(() => null);
        if (panel) await panel.edit({ embeds: [buildPreviewEmbed(setup)], components: buildSetupComponents(setupId) });
      } catch {}
      return interaction.reply({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('✅ Embed mis à jour.')], ephemeral: true });
    }

    // 📥 JOIN-EMBED SETUP — bouton Valider/Annuler
    if (interaction.isButton() && interaction.customId.startsWith('je_validate_')) {
      const setupId = interaction.customId.replace('je_validate_', '');
      const setup = global.joinEmbedSetups?.[setupId];
      if (!setup || setup.authorId !== interaction.user.id) return interaction.reply({ content: '⛔ Ce n\'est pas ton panneau.', ephemeral: true });

      const { getGuildConfig, saveGuildConfig } = await import('../utils/store.js');
      const cfg = getGuildConfig(interaction.guild.id);
      if (!cfg.joinEmbed) cfg.joinEmbed = {};
      cfg.joinEmbed.enabled = true;
      cfg.joinEmbed.channelId = setup.channelId;
      cfg.joinEmbed.description = setup.description;
      cfg.joinEmbed.title = setup.title;
      cfg.joinEmbed.color = setup.color;
      cfg.joinEmbed.footer = setup.footer;
      cfg.joinEmbed.image = setup.image;
      cfg.joinEmbed.thumbnail = setup.thumbnail;
      saveGuildConfig(interaction.guild.id, cfg);
      delete global.joinEmbedSetups[setupId];

      try {
        const panel = await interaction.channel.messages.fetch(setup.panelId).catch(() => null);
        if (panel) await panel.edit({ embeds: [new EmbedBuilder().setColor(0x57F287).setTitle('✅ Join embed sauvegardé !').setDescription(`L'embed sera envoyé dans <#${setup.channelId}> à chaque arrivée.`)], components: [] });
      } catch {}
      return interaction.reply({ embeds: [new EmbedBuilder().setColor(0x57F287).setDescription('✅ Join embed configuré et activé !')], ephemeral: true });
    }

    if (interaction.isButton() && interaction.customId.startsWith('je_cancel_')) {
      const setupId = interaction.customId.replace('je_cancel_', '');
      const setup = global.joinEmbedSetups?.[setupId];
      if (!setup || setup.authorId !== interaction.user.id) return interaction.reply({ content: '⛔ Ce n\'est pas ton panneau.', ephemeral: true });
      delete global.joinEmbedSetups[setupId];
      try {
        const panel = await interaction.channel.messages.fetch(setup.panelId).catch(() => null);
        if (panel) await panel.edit({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Configuration annulée.')], components: [] });
      } catch {}
      return interaction.reply({ content: '❌ Annulé.', ephemeral: true });
    }

    // 🐍 SNAKE
    if (interaction.isButton() && interaction.customId.startsWith('snake_')) {
      const parts = interaction.customId.split('_');
      const sessionId = `${parts[1]}_${parts[2]}`;
      const dir = parts[3];
      const session = global.snakeSessions?.[sessionId];

      if (!session) return interaction.reply({ content: '❌ Partie expirée.', ephemeral: true });
      if (interaction.user.id !== session.playerId) return interaction.reply({ content: '⛔ Ce n\'est pas ta partie.', ephemeral: true });

      const COLS = 8, ROWS = 8;
      const EMPTY = '⬛', SNAKE_C = '🟩', HEAD = '🐍', FOOD = '🍎';

      const dirs = { up: {x:0,y:-1}, down: {x:0,y:1}, left: {x:-1,y:0}, right: {x:1,y:0} };
      const newDir = dirs[dir];

      // Empêche demi-tour
      if (newDir.x === -session.dir.x && newDir.y === -session.dir.y) {
        return interaction.reply({ content: '❌ Tu ne peux pas faire demi-tour !', ephemeral: true });
      }
      session.dir = newDir;

      const head = { x: session.snake[0].x + newDir.x, y: session.snake[0].y + newDir.y };

      // Collision mur ou soi-même
      if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS || session.snake.some(s => s.x === head.x && s.y === head.y)) {
        delete global.snakeSessions[sessionId];
        const grid = Array(ROWS).fill(null).map(() => Array(COLS).fill(EMPTY));
        session.snake.forEach((s, i) => { if (s.y >= 0 && s.y < ROWS && s.x >= 0 && s.x < COLS) grid[s.y][s.x] = i === 0 ? HEAD : SNAKE_C; });
        if (session.food) grid[session.food.y][session.food.x] = FOOD;
        const board = grid.map(r => r.join('')).join('\n');
        return interaction.update({ embeds: [new EmbedBuilder().setColor(0xFF0000).setTitle('🐍 Game Over !').setDescription(`${board}\n\n**Score final:** ${session.score}`)], components: [] });
      }

      session.snake.unshift(head);
      const ateFood = head.x === session.food.x && head.y === session.food.y;
      if (ateFood) {
        session.score++;
        let newFood;
        do { newFood = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) }; }
        while (session.snake.some(s => s.x === newFood.x && s.y === newFood.y));
        session.food = newFood;
      } else {
        session.snake.pop();
      }

      const grid = Array(ROWS).fill(null).map(() => Array(COLS).fill(EMPTY));
      session.snake.forEach((s, i) => { if (s.y >= 0 && s.y < ROWS && s.x >= 0 && s.x < COLS) grid[s.y][s.x] = i === 0 ? HEAD : SNAKE_C; });
      if (session.food) grid[session.food.y][session.food.x] = FOOD;
      const board = grid.map(r => r.join('')).join('\n');

      const buildCtrls = (id, disabled=false) => [
        new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId(`snake_${id}_up`).setLabel('⬆️').setStyle(ButtonStyle.Secondary).setDisabled(disabled)),
        new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId(`snake_${id}_left`).setLabel('⬅️').setStyle(ButtonStyle.Secondary).setDisabled(disabled),
          new ButtonBuilder().setCustomId(`snake_${id}_down`).setLabel('⬇️').setStyle(ButtonStyle.Secondary).setDisabled(disabled),
          new ButtonBuilder().setCustomId(`snake_${id}_right`).setLabel('➡️').setStyle(ButtonStyle.Secondary).setDisabled(disabled),
        ),
      ];

      return interaction.update({
        embeds: [new EmbedBuilder().setColor(0x57F287).setTitle('🐍 Snake').setDescription(`${board}\n\n**Score:** ${session.score}`).setFooter({ text: `${session.playerTag}` })],
        components: buildCtrls(sessionId)
      });
    }

    // 🪨📄✂️ PIERRE PAPIER CISEAU
    if (interaction.isButton() && interaction.customId.startsWith('ppc_')) {
      const parts = interaction.customId.split('_');
      const sessionId = `${parts[1]}_${parts[2]}`;
      const choice = parts[3];
      const session = global.pierreSessions?.[sessionId];

      if (!session) return interaction.reply({ content: '❌ Partie expirée.', ephemeral: true });

      const CHOICES = { pierre: '🪨', papier: '📄', ciseau: '✂️' };
      const WINS = { pierre: 'ciseau', papier: 'pierre', ciseau: 'papier' };

      // vs Bot
      if (session.vsBot) {
        if (interaction.user.id !== session.p1) return interaction.reply({ content: '⛔ Ce n\'est pas ta partie.', ephemeral: true });
        const botChoice = ['pierre', 'papier', 'ciseau'][Math.floor(Math.random() * 3)];
        const result = choice === botChoice ? 'draw' : WINS[choice] === botChoice ? 'win' : 'lose';
        const color = result === 'win' ? 0x57F287 : result === 'lose' ? 0xFF0000 : 0xFF9900;
        const desc = result === 'win' ? '🏆 Tu as gagné !' : result === 'lose' ? '💀 Tu as perdu !' : '🤝 Égalité !';
        delete global.pierreSessions[sessionId];
        return interaction.update({ embeds: [new EmbedBuilder().setColor(color).setTitle('🪨📄✂️ Résultat').setDescription(`**${session.p1Tag}:** ${CHOICES[choice]}\n**SupremeBot:** ${CHOICES[botChoice]}\n\n${desc}`)], components: [] });
      }

      // vs Joueur
      if (interaction.user.id === session.p1 && !session.p1Choice) {
        session.p1Choice = choice;
        await interaction.reply({ content: `✅ Tu as choisi ${CHOICES[choice]} ! En attente de l'adversaire...`, ephemeral: true });
      } else if (interaction.user.id === session.p2 && !session.p2Choice) {
        session.p2Choice = choice;
        await interaction.reply({ content: `✅ Tu as choisi ${CHOICES[choice]} !`, ephemeral: true });
      } else {
        return interaction.reply({ content: '⛔ Tu as déjà fait ton choix ou ce n\'est pas ta partie.', ephemeral: true });
      }

      if (session.p1Choice && session.p2Choice) {
        const r1 = session.p1Choice === session.p2Choice ? 'draw' : WINS[session.p1Choice] === session.p2Choice ? 'win' : 'lose';
        const color = r1 === 'draw' ? 0xFF9900 : 0x57F287;
        const desc = r1 === 'draw' ? '🤝 Égalité !' : r1 === 'win' ? `🏆 **${session.p1Tag}** a gagné !` : `🏆 **${session.p2Tag}** a gagné !`;
        delete global.pierreSessions[sessionId];
        return interaction.message.edit({ embeds: [new EmbedBuilder().setColor(color).setTitle('🪨📄✂️ Résultat').setDescription(`**${session.p1Tag}:** ${CHOICES[session.p1Choice]}\n**${session.p2Tag}:** ${CHOICES[session.p2Choice]}\n\n${desc}`)], components: [] });
      }

      // Attente du 2ème joueur
      if (session.p1Choice && !session.p2Choice) {
        return interaction.message.edit({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setTitle('🪨📄✂️ Pierre / Papier / Ciseau').setDescription(`**${session.p1Tag}** a fait son choix !\n\n<@${session.p2}>, à toi de jouer !`)], components: [interaction.message.components[0]] });
      }
    }

    // 🎯 PENDU
    if (interaction.isButton() && interaction.customId.startsWith('pendu_')) {
      const parts = interaction.customId.split('_');
      const action = parts[1];
      const sessionId = parts.slice(2).join('_');
      const session = global.penduSessions?.[sessionId];

      if (!session) return interaction.reply({ content: '❌ Partie expirée.', ephemeral: true });
      if (interaction.user.id !== session.playerId) return interaction.reply({ content: '⛔ Ce n\'est pas ta partie.', ephemeral: true });

      if (action === 'quit') {
        delete global.penduSessions[sessionId];
        return interaction.update({ embeds: [new EmbedBuilder().setColor(0xFF0000).setTitle('🎯 Pendu — Abandonné').setDescription(`Le mot était : **${session.word}**`)], components: [] });
      }

      if (action === 'guess' || action === 'word') {
        const modal = new ModalBuilder().setCustomId(`pendu_modal_${action}_${sessionId}`).setTitle(action === 'guess' ? 'Proposer une lettre' : 'Deviner le mot');
        modal.addComponents(new ActionRowBuilder().addComponents(
          new TextInputBuilder().setCustomId('pendu_input').setLabel(action === 'guess' ? 'Une lettre' : 'Le mot complet').setStyle(TextInputStyle.Short).setRequired(true).setMaxLength(action === 'guess' ? 1 : 50)
        ));
        return interaction.showModal(modal);
      }
    }

    if (interaction.isModalSubmit() && interaction.customId.startsWith('pendu_modal_')) {
      const parts = interaction.customId.replace('pendu_modal_', '').split('_');
      const action = parts[0];
      const sessionId = parts.slice(1).join('_');
      const session = global.penduSessions?.[sessionId];
      if (!session) return interaction.reply({ content: '❌ Partie expirée.', ephemeral: true });

      const input = interaction.fields.getTextInputValue('pendu_input').toLowerCase().trim();

      const HANGMAN = ['```\n  +---+\n  |   |\n      |\n      |\n      |\n      |\n=========```','```\n  +---+\n  |   |\n  O   |\n      |\n      |\n      |\n=========```','```\n  +---+\n  |   |\n  O   |\n  |   |\n      |\n      |\n=========```','```\n  +---+\n  |   |\n  O   |\n /|   |\n      |\n      |\n=========```','```\n  +---+\n  |   |\n  O   |\n /|\\  |\n      |\n      |\n=========```','```\n  +---+\n  |   |\n  O   |\n /|\\  |\n /    |\n      |\n=========```','```\n  +---+\n  |   |\n  O   |\n /|\\  |\n / \\  |\n      |\n=========```'];

      const buildPenduEmbed = (s) => {
        const display = s.word.split('').map(c => c === ' ' ? ' ' : (s.guessed.includes(c) ? c : '_')).join(' ');
        return new EmbedBuilder().setColor(s.errors >= 6 ? 0xFF0000 : s.errors >= 4 ? 0xFF9900 : 0x2B5CFF)
          .setTitle(`🎯 Pendu — ${s.category}`)
          .setDescription(`${HANGMAN[s.errors]}\n**Mot:** \`${display}\`\n\n❌ Erreurs (${s.errors}/6): ${s.wrongLetters.join(' ') || 'Aucune'}\n✅ Lettres trouvées: ${s.guessed.filter(l => s.word.includes(l)).join(' ') || 'Aucune'}`)
          .setFooter({ text: `${s.playerTag}` });
      };

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId(`pendu_guess_${sessionId}`).setLabel('✏️ Proposer une lettre').setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId(`pendu_word_${sessionId}`).setLabel('💡 Deviner le mot').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId(`pendu_quit_${sessionId}`).setLabel('🚪 Abandonner').setStyle(ButtonStyle.Danger),
      );

      if (action === 'word') {
        if (input === session.word) {
          delete global.penduSessions[sessionId];
          return interaction.update({ embeds: [new EmbedBuilder().setColor(0x57F287).setTitle('🎉 Bravo !').setDescription(`Tu as trouvé le mot : **${session.word}** !`)], components: [] });
        } else {
          session.errors = Math.min(6, session.errors + 2);
          if (session.errors >= 6) {
            delete global.penduSessions[sessionId];
            return interaction.update({ embeds: [new EmbedBuilder().setColor(0xFF0000).setTitle('💀 Perdu !').setDescription(`Mauvaise réponse ! Le mot était : **${session.word}**`)], components: [] });
          }
          await interaction.reply({ content: `❌ Mauvaise réponse ! (-2 tentatives)`, ephemeral: true });
          return interaction.message.edit({ embeds: [buildPenduEmbed(session)], components: [row] });
        }
      }

      // Lettre
      if (session.guessed.includes(input)) return interaction.reply({ content: `⚠️ Tu as déjà proposé la lettre **${input}**.`, ephemeral: true });
      session.guessed.push(input);

      if (!session.word.includes(input)) {
        session.wrongLetters.push(input);
        session.errors++;
      }

      const display = session.word.split('').map(c => c === ' ' ? ' ' : (session.guessed.includes(c) ? c : '_')).join(' ');
      const won = !display.includes('_');

      if (won) {
        delete global.penduSessions[sessionId];
        return interaction.update({ embeds: [new EmbedBuilder().setColor(0x57F287).setTitle('🎉 Bravo !').setDescription(`Tu as trouvé le mot : **${session.word}** !`)], components: [] });
      }
      if (session.errors >= 6) {
        delete global.penduSessions[sessionId];
        return interaction.update({ embeds: [new EmbedBuilder().setColor(0xFF0000).setTitle('💀 Perdu !').setDescription(`${HANGMAN[6]}\nLe mot était : **${session.word}**`)], components: [] });
      }

      return interaction.update({ embeds: [buildPenduEmbed(session)], components: [row] });
    }

    // 🔴🟡 PUISSANCE 4
    if (interaction.isButton() && interaction.customId.startsWith('p4_')) {
      const parts = interaction.customId.split('_');
      const sessionId = `${parts[1]}_${parts[2]}`;
      const col = parseInt(parts[3]);
      const session = global.p4Sessions?.[sessionId];

      if (!session) return interaction.reply({ content: '❌ Partie expirée.', ephemeral: true });
      if (interaction.user.id !== session.turn) return interaction.reply({ content: '⛔ Ce n\'est pas ton tour !', ephemeral: true });

      const symbol = session.turn === session.p1 ? '🔴' : '🟡';
      const ROWS = 6, COLS = 7, EMPTY = '⬛';

      const dropPiece = (board, c, sym) => { for (let r = ROWS-1; r >= 0; r--) { if (!board[r][c]) { board[r][c] = sym; return r; } } return -1; };
      const checkWin = (board) => {
        for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
          const s = board[r][c]; if (!s) continue;
          if (c+3<COLS && s===board[r][c+1] && s===board[r][c+2] && s===board[r][c+3]) return s;
          if (r+3<ROWS && s===board[r+1][c] && s===board[r+2][c] && s===board[r+3][c]) return s;
          if (r+3<ROWS && c+3<COLS && s===board[r+1][c+1] && s===board[r+2][c+2] && s===board[r+3][c+3]) return s;
          if (r+3<ROWS && c-3>=0 && s===board[r+1][c-1] && s===board[r+2][c-2] && s===board[r+3][c-3]) return s;
        }
        return board[0].every(c => c) ? 'draw' : null;
      };
      const renderBoard = (board) => board.map(row => row.map(c => c || EMPTY).join('')).join('\n');
      const buildCols = (id, board, disabled=false) => {
        const rows = [];
        for (let chunk = 0; chunk < 2; chunk++) {
          const row = new ActionRowBuilder();
          const start = chunk*4, end = Math.min(start+4, COLS);
          for (let c = start; c < end; c++) row.addComponents(new ButtonBuilder().setCustomId(`p4_${id}_${c}`).setLabel(`${c+1}`).setStyle(ButtonStyle.Primary).setDisabled(disabled || board[0][c] !== null));
          rows.push(row);
        }
        return rows;
      };

      if (dropPiece(session.board, col, symbol) === -1) return interaction.reply({ content: '❌ Colonne pleine.', ephemeral: true });

      const winner = checkWin(session.board);
      if (winner) {
        session.winner = winner;
        delete global.p4Sessions[sessionId];
        const desc = winner === 'draw' ? '🤝 Match nul !' : `🏆 **${winner === '🔴' ? session.p1Tag : session.p2Tag}** a gagné !`;
        return interaction.update({ embeds: [new EmbedBuilder().setColor(0xFFD700).setTitle('🔴🟡 Puissance 4').setDescription(`🔴 **${session.p1Tag}** vs 🟡 **${session.p2Tag}**\n\n${renderBoard(session.board)}\n\n${desc}`)], components: buildCols(sessionId, session.board, true) });
      }

      session.turn = session.turn === session.p1 ? session.p2 : session.p1;
      const current = session.turn === session.p1 ? session.p1Tag : session.p2Tag;
      const sym = session.turn === session.p1 ? '🔴' : '🟡';

      return interaction.update({
        embeds: [new EmbedBuilder().setColor(0x2B5CFF).setTitle('🔴🟡 Puissance 4').setDescription(`🔴 **${session.p1Tag}** vs 🟡 **${session.p2Tag}**\n\n${renderBoard(session.board)}\n\nTour de **${current}** (${sym})`).setFooter({ text: 'Choisis une colonne (1-7)' })],
        components: buildCols(sessionId, session.board)
      });
    }

    // ⭕❌ MORPION
    if (interaction.isButton() && interaction.customId.startsWith('morpion_')) {
      const parts = interaction.customId.split('_');
      const sessionId = `${parts[1]}_${parts[2]}`;
      const idx = parseInt(parts[3]);
      const session = global.morpionSessions?.[sessionId];

      if (!session) return interaction.reply({ content: '❌ Partie expirée.', ephemeral: true });
      if (interaction.user.id !== session.turn) return interaction.reply({ content: '⛔ Ce n\'est pas ton tour !', ephemeral: true });
      if (session.board[idx]) return interaction.reply({ content: '❌ Case déjà jouée.', ephemeral: true });

      const symbol = session.turn === session.playerX ? 'X' : 'O';
      session.board[idx] = symbol;

      const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
      let winner = null;
      for (const [a,b,c] of wins) {
        if (session.board[a] && session.board[a] === session.board[b] && session.board[a] === session.board[c]) { winner = session.board[a]; break; }
      }
      if (!winner && session.board.every(c => c)) winner = 'draw';

      if (winner) { session.winner = winner; delete global.morpionSessions[sessionId]; }
      else session.turn = session.turn === session.playerX ? session.playerO : session.playerX;

      const mBuildBoard = (s) => {
        const rows = [];
        for (let r = 0; r < 3; r++) {
          const row = new ActionRowBuilder();
          for (let c = 0; c < 3; c++) {
            const i = r * 3 + c;
            const v = s.board[i];
            row.addComponents(new ButtonBuilder().setCustomId(`morpion_${s.id}_${i}`).setLabel(v === 'X' ? '❌' : v === 'O' ? '⭕' : '⬜').setStyle(v === 'X' ? ButtonStyle.Danger : v === 'O' ? ButtonStyle.Primary : ButtonStyle.Secondary).setDisabled(!!v || !!s.winner));
          }
          rows.push(row);
        }
        return rows;
      };
      const mBuildEmbed = (s) => {
        const current = s.turn === s.playerX ? s.playerXTag : s.playerOTag;
        const desc = s.winner ? (s.winner === 'draw' ? '🤝 Match nul !' : `🏆 **${s.winner === 'X' ? s.playerXTag : s.playerOTag}** a gagné !`) : `Tour de **${current}** (${s.turn === s.playerX ? '❌' : '⭕'})`;
        return new EmbedBuilder().setColor(0x2B5CFF).setTitle('⭕❌ Morpion').setDescription(`❌ ${s.playerXTag} vs ⭕ ${s.playerOTag}\n\n${desc}`);
      };

      return interaction.update({ embeds: [mBuildEmbed(session)], components: mBuildBoard(session) });
    }

    // ⚔️ FIGHT
    if (interaction.isButton() && interaction.customId.startsWith('fight_')) {
      const parts = interaction.customId.split('_');
      const action = parts[1];
      const sessionId = parts.slice(2).join('_');
      const session = global.fightSessions?.[sessionId];

      if (!session) return interaction.reply({ content: '❌ Ce défi a expiré.', ephemeral: true });

      if (action === 'decline') {
        if (interaction.user.id !== session.target.id) return interaction.reply({ content: '⛔ Ce n\'est pas ton défi.', ephemeral: true });
        delete global.fightSessions[sessionId];
        return interaction.update({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription(`**${session.target.tag}** a refusé le défi.`)], components: [] });
      }

      if (action === 'accept') {
        if (interaction.user.id !== session.target.id) return interaction.reply({ content: '⛔ Ce n\'est pas ton défi.', ephemeral: true });

        const buildFightEmbed = (s) => new EmbedBuilder().setColor(0xFF4444)
          .setTitle('⚔️ Combat en cours !')
          .addFields(
            { name: `❤️ ${s.challenger.tag}`, value: `${'█'.repeat(Math.ceil(s.challenger.hp / 10))}${'░'.repeat(10 - Math.ceil(s.challenger.hp / 10))} **${s.challenger.hp}/100**`, inline: false },
            { name: `❤️ ${s.target.tag}`,     value: `${'█'.repeat(Math.ceil(s.target.hp / 10))}${'░'.repeat(10 - Math.ceil(s.target.hp / 10))} **${s.target.hp}/100**`, inline: false },
          )
          .setDescription(`Tour de <@${s.turn}>`)
          .setFooter({ text: 'Clique sur Attaquer !' });

        const fightRow = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId(`fight_attack_${sessionId}`).setLabel('⚔️ Attaquer').setStyle(ButtonStyle.Danger),
          new ButtonBuilder().setCustomId(`fight_heal_${sessionId}`).setLabel('💊 Soigner (+20 HP)').setStyle(ButtonStyle.Success),
        );

        return interaction.update({ embeds: [buildFightEmbed(session)], components: [fightRow] });
      }

      if (action === 'attack' || action === 'heal') {
        if (interaction.user.id !== session.turn) return interaction.reply({ content: '⛔ Ce n\'est pas ton tour !', ephemeral: true });

        const attacker = session.turn === session.challenger.id ? session.challenger : session.target;
        const defender = session.turn === session.challenger.id ? session.target : session.challenger;

        if (action === 'attack') {
          const dmg = Math.floor(Math.random() * 30) + 10;
          defender.hp = Math.max(0, defender.hp - dmg);
        } else {
          attacker.hp = Math.min(100, attacker.hp + 20);
        }

        session.turn = defender.id;

        if (defender.hp <= 0) {
          delete global.fightSessions[sessionId];
          return interaction.update({
            embeds: [new EmbedBuilder().setColor(0xFFD700)
              .setTitle('🏆 Combat terminé !')
              .setDescription(`**${attacker.tag}** remporte le combat contre **${defender.tag}** !`)
              .setTimestamp()],
            components: []
          });
        }

        const buildFightEmbed = (s) => new EmbedBuilder().setColor(0xFF4444)
          .setTitle('⚔️ Combat en cours !')
          .addFields(
            { name: `❤️ ${s.challenger.tag}`, value: `${'█'.repeat(Math.ceil(s.challenger.hp / 10))}${'░'.repeat(10 - Math.ceil(s.challenger.hp / 10))} **${s.challenger.hp}/100**`, inline: false },
            { name: `❤️ ${s.target.tag}`,     value: `${'█'.repeat(Math.ceil(s.target.hp / 10))}${'░'.repeat(10 - Math.ceil(s.target.hp / 10))} **${s.target.hp}/100**`, inline: false },
          )
          .setDescription(`Tour de <@${s.turn}>`)
          .setFooter({ text: 'Clique sur Attaquer !' });

        const fightRow = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId(`fight_attack_${sessionId}`).setLabel('⚔️ Attaquer').setStyle(ButtonStyle.Danger),
          new ButtonBuilder().setCustomId(`fight_heal_${sessionId}`).setLabel('💊 Soigner (+20 HP)').setStyle(ButtonStyle.Success),
        );

        return interaction.update({ embeds: [buildFightEmbed(session)], components: [fightRow] });
      }
    }

    // 🎨 LEVELCARD — select couleur
    if (interaction.isStringSelectMenu() && interaction.customId.startsWith('levelcard_color_')) {
      const userId = interaction.customId.replace('levelcard_color_', '');
      if (interaction.user.id !== userId) return interaction.reply({ content: '⛔ Ce n\'est pas ton menu.', ephemeral: true });
      const { getGuildConfig: getGC, saveGuildConfig: saveGC } = await import('../utils/store.js');
      const cfg = getGC(interaction.guild.id);
      if (!cfg.levelcard) cfg.levelcard = {};
      cfg.levelcard.color = interaction.values[0];
      saveGC(interaction.guild.id, cfg);
      return interaction.reply({ embeds: [new EmbedBuilder().setColor(parseInt(interaction.values[0].replace('#',''), 16)).setDescription(`✅ Couleur de la levelcard définie sur \`${interaction.values[0]}\`.`)], ephemeral: true });
    }

    // 🧮 CALCULATRICE
    if (interaction.isButton() && interaction.customId.startsWith('calc_')) {
      const label = interaction.customId.replace('calc_', '');
      const userId = interaction.user.id;
      if (!global.calcSessions) global.calcSessions = {};
      if (!global.calcSessions[userId]) global.calcSessions[userId] = { display: '0', expr: '' };
      const session = global.calcSessions[userId];

      if (label === 'C') {
        session.display = '0';
        session.expr = '';
      } else if (label === '⌫') {
        session.display = session.display.length > 1 ? session.display.slice(0, -1) : '0';
        session.expr = session.expr.length > 1 ? session.expr.slice(0, -1) : '';
      } else if (label === '=') {
        try {
          const expr = session.expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
          const result = Function(`"use strict"; return (${expr})`)();
          session.display = String(parseFloat(result.toFixed(10)));
          session.expr = session.display;
        } catch {
          session.display = 'Erreur';
          session.expr = '';
        }
      } else if (label === '±') {
        if (session.display !== '0') {
          session.display = session.display.startsWith('-') ? session.display.slice(1) : `-${session.display}`;
          session.expr = session.display;
        }
      } else if (label === '%') {
        try {
          const val = parseFloat(session.display) / 100;
          session.display = String(val);
          session.expr = session.display;
        } catch { session.display = 'Erreur'; }
      } else {
        if (session.display === '0' && !['÷','×','−','+','.'].includes(label)) {
          session.display = label;
          session.expr = label;
        } else {
          session.display += label;
          session.expr += label;
        }
      }

      const buildCalcEmbed = (d) => new EmbedBuilder().setColor(0x2B5CFF).setTitle('🧮 Calculatrice').setDescription(`\`\`\`\n${d || '0'}\n\`\`\``);
      const buildCalcRows = () => {
        const buttons = [['C','±','%','÷'],['7','8','9','×'],['4','5','6','−'],['1','2','3','+'],['0','.','⌫','=']];
        return buttons.map(row => new ActionRowBuilder().addComponents(
          row.map(l => new ButtonBuilder().setCustomId(`calc_${l}`).setLabel(l)
            .setStyle(['÷','×','−','+','='].includes(l) ? ButtonStyle.Primary : l === 'C' ? ButtonStyle.Danger : ButtonStyle.Secondary))
        ));
      };

      return interaction.update({ embeds: [buildCalcEmbed(session.display)], components: buildCalcRows() });
    }

    // 🎭 ROLEMENU — bouton ✏️ Titre
    if (interaction.isButton() && interaction.customId.startsWith('rm_edit_title_')) {
      if (!interaction.member.permissions.has('Administrator')) return interaction.reply({ content: '⛔ Permission refusée.', ephemeral: true });
      const menuId = interaction.customId.replace('rm_edit_title_', '');
      const modal = new ModalBuilder().setCustomId(`rm_title_modal_${menuId}`).setTitle('Modifier le titre');
      modal.addComponents(
        new ActionRowBuilder().addComponents(
          new TextInputBuilder().setCustomId('title').setLabel('Titre du menu').setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder('🎭 Menu de rôles')
        ),
        new ActionRowBuilder().addComponents(
          new TextInputBuilder().setCustomId('description').setLabel('Description').setStyle(TextInputStyle.Paragraph).setRequired(false).setPlaceholder('Sélectionne un rôle ci-dessous.')
        )
      );
      return interaction.showModal(modal);
    }

    // 🎭 ROLEMENU — modal titre
    if (interaction.isModalSubmit() && interaction.customId.startsWith('rm_title_modal_')) {
      if (!interaction.member.permissions.has('Administrator')) return interaction.reply({ content: '⛔ Permission refusée.', ephemeral: true });
      const menuId = interaction.customId.replace('rm_title_modal_', '');
      const cfg = getGuildConfig(interaction.guild.id);
      if (!cfg.roleMenus?.[menuId]) return interaction.reply({ content: '❌ Menu introuvable.', ephemeral: true });
      cfg.roleMenus[menuId].title = interaction.fields.getTextInputValue('title');
      cfg.roleMenus[menuId].description = interaction.fields.getTextInputValue('description') || 'Sélectionne un rôle.';
      saveGuildConfig(interaction.guild.id, cfg);
      return interaction.reply({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('✅ Titre mis à jour.')], ephemeral: true });
    }

    // 🎭 ROLEMENU — bouton ➕ Ajouter rôle
    if (interaction.isButton() && interaction.customId.startsWith('rm_add_role_')) {
      if (!interaction.member.permissions.has('Administrator')) return interaction.reply({ content: '⛔ Permission refusée.', ephemeral: true });
      const menuId = interaction.customId.replace('rm_add_role_', '');
      const modal = new ModalBuilder().setCustomId(`rm_addrole_modal_${menuId}`).setTitle('Ajouter un rôle');
      modal.addComponents(
        new ActionRowBuilder().addComponents(
          new TextInputBuilder().setCustomId('roleid').setLabel('ID du rôle').setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder('123456789012345678')
        ),
        new ActionRowBuilder().addComponents(
          new TextInputBuilder().setCustomId('label').setLabel('Label (optionnel)').setStyle(TextInputStyle.Short).setRequired(false).setPlaceholder('Ex: Membre VIP')
        )
      );
      return interaction.showModal(modal);
    }

    // 🎭 ROLEMENU — modal ajouter rôle
    if (interaction.isModalSubmit() && interaction.customId.startsWith('rm_addrole_modal_')) {
      if (!interaction.member.permissions.has('Administrator')) return interaction.reply({ content: '⛔ Permission refusée.', ephemeral: true });
      const menuId = interaction.customId.replace('rm_addrole_modal_', '');
      const cfg = getGuildConfig(interaction.guild.id);
      if (!cfg.roleMenus?.[menuId]) return interaction.reply({ content: '❌ Menu introuvable.', ephemeral: true });
      const roleId = interaction.fields.getTextInputValue('roleid').trim();
      const label = interaction.fields.getTextInputValue('label').trim() || null;
      const role = interaction.guild.roles.cache.get(roleId);
      if (!role) return interaction.reply({ content: '❌ Rôle introuvable avec cet ID.', ephemeral: true });
      if (!cfg.roleMenus[menuId].roles) cfg.roleMenus[menuId].roles = [];
      if (cfg.roleMenus[menuId].roles.find(r => r.id === roleId)) return interaction.reply({ content: '⚠️ Ce rôle est déjà dans le menu.', ephemeral: true });
      cfg.roleMenus[menuId].roles.push({ id: roleId, label: label || role.name });
      saveGuildConfig(interaction.guild.id, cfg);
      return interaction.reply({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription(`✅ Rôle <@&${roleId}> ajouté au menu.`)], ephemeral: true });
    }

    // 🎭 ROLEMENU — bouton ➖ Retirer rôle
    if (interaction.isButton() && interaction.customId.startsWith('rm_remove_role_')) {
      if (!interaction.member.permissions.has('Administrator')) return interaction.reply({ content: '⛔ Permission refusée.', ephemeral: true });
      const menuId = interaction.customId.replace('rm_remove_role_', '');
      const cfg = getGuildConfig(interaction.guild.id);
      if (!cfg.roleMenus?.[menuId]?.roles?.length) return interaction.reply({ content: '⚠️ Aucun rôle dans ce menu.', ephemeral: true });
      const modal = new ModalBuilder().setCustomId(`rm_removerole_modal_${menuId}`).setTitle('Retirer un rôle');
      modal.addComponents(
        new ActionRowBuilder().addComponents(
          new TextInputBuilder().setCustomId('roleid').setLabel('ID du rôle à retirer').setStyle(TextInputStyle.Short).setRequired(true)
        )
      );
      return interaction.showModal(modal);
    }

    // 🎭 ROLEMENU — modal retirer rôle
    if (interaction.isModalSubmit() && interaction.customId.startsWith('rm_removerole_modal_')) {
      if (!interaction.member.permissions.has('Administrator')) return interaction.reply({ content: '⛔ Permission refusée.', ephemeral: true });
      const menuId = interaction.customId.replace('rm_removerole_modal_', '');
      const cfg = getGuildConfig(interaction.guild.id);
      if (!cfg.roleMenus?.[menuId]) return interaction.reply({ content: '❌ Menu introuvable.', ephemeral: true });
      const roleId = interaction.fields.getTextInputValue('roleid').trim();
      cfg.roleMenus[menuId].roles = cfg.roleMenus[menuId].roles.filter(r => r.id !== roleId);
      saveGuildConfig(interaction.guild.id, cfg);
      return interaction.reply({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription(`✅ Rôle retiré du menu.`)], ephemeral: true });
    }

    // 🎭 ROLEMENU — bouton 📤 Publier
    if (interaction.isButton() && interaction.customId.startsWith('rm_publish_')) {
      if (!interaction.member.permissions.has('Administrator')) return interaction.reply({ content: '⛔ Permission refusée.', ephemeral: true });
      const menuId = interaction.customId.replace('rm_publish_', '');
      const cfg = getGuildConfig(interaction.guild.id);
      const menuData = cfg.roleMenus?.[menuId];
      if (!menuData) return interaction.reply({ content: '❌ Menu introuvable.', ephemeral: true });
      if (!menuData.roles?.length) return interaction.reply({ content: '❌ Ajoute au moins un rôle avant de publier.', ephemeral: true });

      const { buildPreviewEmbed } = await import('../commands/rolemenu.js');

      // Construit les boutons de rôles (max 25, 5 par ligne)
      const rows = [];
      for (let i = 0; i < Math.min(menuData.roles.length, 25); i += 5) {
        const row = new ActionRowBuilder();
        menuData.roles.slice(i, i + 5).forEach(r => {
          row.addComponents(
            new ButtonBuilder().setCustomId(`rm_role_${r.id}`).setLabel(r.label || r.id).setStyle(ButtonStyle.Secondary)
          );
        });
        rows.push(row);
      }

      const channel = interaction.guild.channels.cache.get(menuData.channelId) || interaction.channel;
      const published = await channel.send({ embeds: [buildPreviewEmbed(menuData)], components: rows });

      // Met à jour l'ID du message publié
      cfg.roleMenus[published.id] = { ...menuData, panelMessageId: published.id };
      if (published.id !== menuId) delete cfg.roleMenus[menuId];
      saveGuildConfig(interaction.guild.id, cfg);

      return interaction.reply({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription(`✅ Menu publié dans <#${channel.id}> !`)], ephemeral: true });
    }

    // 🎭 ROLEMENU — clic sur un rôle
    if (interaction.isButton() && interaction.customId.startsWith('rm_role_')) {
      const roleId = interaction.customId.replace('rm_role_', '');
      const role = interaction.guild.roles.cache.get(roleId);
      if (!role) return interaction.reply({ content: '❌ Rôle introuvable.', ephemeral: true });

      if (interaction.member.roles.cache.has(roleId)) {
        await interaction.member.roles.remove(role).catch(() => {});
        return interaction.reply({ embeds: [new EmbedBuilder().setColor(0xFF9900).setDescription(`🔴 Le rôle ${role} t'a été retiré.`)], ephemeral: true });
      } else {
        await interaction.member.roles.add(role).catch(() => {});
        return interaction.reply({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription(`🟢 Le rôle ${role} t'a été attribué.`)], ephemeral: true });
      }
    }

    // 💰 BOUTONS MÉTHODES DE PAIEMENT
    if (interaction.isButton() && (interaction.customId === 'payment_paypal' || interaction.customId === 'payment_ltc')) {
      const { default: paiementCmd } = await import('../commands/paiement.js');
      return paiementCmd.handleButton(interaction);
    }

  } catch (err) {
    // Ignore "Unknown interaction" (10062) — interaction expirée ou bot en double
    if (err?.code === 10062) return;
    console.error('[interactionCreate]', err);
    try {
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp({ content: '❌ Une erreur est survenue.', ephemeral: true });
      } else {
        await interaction.reply({ content: '❌ Une erreur est survenue.', ephemeral: true });
      }
    } catch {}
  }
  }
};
