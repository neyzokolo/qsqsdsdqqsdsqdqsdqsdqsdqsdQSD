import {
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  ButtonBuilder,
  ButtonStyle
} from 'discord.js';
import { getGuildConfig, saveGuildConfig, getTicket, updateTicket } from '../utils/store.js';

export function buildTicketConfigEmbed(cfg) {
  const t = cfg.ticket;
  const bool = (v) => v ? '✅' : '❌';
  const salon = t.panelChannelId ? `<#${t.panelChannelId}>` : '❌';
  const staffRole = t.staffRoleId ? `<@&${t.staffRoleId}>` : 'Aucun';
  const options = t.options?.length
    ? t.options.map(o => `${o.emoji || '•'} ${o.label}`).join(', ')
    : 'Aucune option configurée';

  return new EmbedBuilder()
    .setColor(0x2B5CFF)
    .setTitle('🎫 Paramètres des tickets')
    .addFields(
      { name: 'Salon', value: salon, inline: true },
      { name: 'Message', value: 'Message automatique', inline: true },
      { name: 'Type', value: 'Boutons', inline: true },
      { name: 'Claim', value: bool(t.claimEnabled), inline: true },
      { name: 'Autoclaim', value: bool(t.autoclaim), inline: true },
      { name: 'Suppression automatique des tickets fermés', value: bool(t.autoDelete), inline: true },
      { name: 'Nombre maximum de ticket par personne', value: `${t.maxOpenPerUser || 1}`, inline: true },
      { name: 'Fermer automatiquement les tickets des membres quittant le serveur', value: bool(t.closeOnLeave), inline: true },
      { name: 'Bouton claim', value: bool(t.claimButton), inline: true },
      { name: 'Bouton close', value: bool(t.closeButton), inline: true },
      { name: 'Transcript MP', value: bool(t.transcriptDM), inline: true },
      { name: 'Rôles requis', value: staffRole, inline: true },
      { name: 'Rôles interdits', value: t.forbiddenRoles?.length ? t.forbiddenRoles.map(r => `<@&${r}>`).join(', ') : 'Aucun', inline: true },
      { name: 'Options', value: options, inline: true }
    )
    .setTimestamp();
}

export function buildOptionEmbed(opt) {
  return new EmbedBuilder()
    .setColor(0x2B5CFF)
    .setTitle('🎫 Paramètres d\'option')
    .addFields(
      { name: 'Catégorie', value: opt.categoryId ? `<#${opt.categoryId}>` : '❌', inline: true },
      { name: 'Emoji', value: opt.emoji || 'None', inline: true },
      { name: 'Texte', value: opt.buttonText || 'Ouvrir un ticket', inline: true },
      { name: 'Description (Sélecteur seulement)', value: opt.description || 'Aucune description', inline: true },
      { name: 'Salon de logs', value: opt.logsChannelId ? `<#${opt.logsChannelId}>` : 'Aucun', inline: true },
      { name: 'Rôles mentionnés', value: opt.mentionRoles?.length ? opt.mentionRoles.map(r => `<@&${r}>`).join(', ') : 'Aucun', inline: true },
      { name: 'Message d\'ouverture de ticket', value: opt.openMessage || 'Merci d\'avoir contacté le support\nDécrivez votre problème puis attendez de recevoir une réponse', inline: false },
      { name: 'Rôles ayant accès', value: opt.accessRoles?.length ? opt.accessRoles.map(r => `<@&${r}>`).join(', ') : 'Aucun', inline: true }
    )
    .setTimestamp();
}

export function buildOptionEditMenu(optValue) {
  const menu = new StringSelectMenuBuilder()
    .setCustomId(`ticket_opt_edit_${optValue}`)
    .setPlaceholder('Fais un choix')
    .addOptions([
      { label: 'Modifier la catégorie', value: 'opt_category', emoji: '📁' },
      { label: 'Modifier l\'emoji', value: 'opt_emoji', emoji: '😀' },
      { label: 'Modifier le texte du bouton', value: 'opt_text', emoji: '✏️' },
      { label: 'Modifier la description', value: 'opt_desc', emoji: '📝' },
      { label: 'Modifier le salon de logs', value: 'opt_logs', emoji: '📋' },
      { label: 'Modifier les rôles mentionnés', value: 'opt_mention', emoji: '🔔' },
      { label: 'Modifier le message d\'ouverture', value: 'opt_message', emoji: '💬' },
      { label: 'Modifier les rôles ayant accès', value: 'opt_access', emoji: '👥' }
    ]);

  const retourBtn = new ButtonBuilder()
    .setCustomId('ticket_opt_back')
    .setLabel('Retour')
    .setStyle(ButtonStyle.Primary)
    .setEmoji('🔄');

  const supprimerBtn = new ButtonBuilder()
    .setCustomId(`ticket_opt_delete_${optValue}`)
    .setLabel('Supprimer')
    .setStyle(ButtonStyle.Danger)
    .setEmoji('❌');

  return [
    new ActionRowBuilder().addComponents(menu),
    new ActionRowBuilder().addComponents(retourBtn, supprimerBtn)
  ];
}

export function buildMainComponents(cfg) {
  // Menu 1 : "Gérer les options" — select menu avec les options existantes + ajouter
  const optionItems = [
    { label: 'Ajouter une option', value: 'add_option', emoji: '➕' }
  ];

  for (const opt of (cfg.ticket.options || [])) {
    optionItems.push({
      label: `${opt.emoji || '•'} ${opt.label}`,
      value: `edit_opt_${opt.value}`,
      description: opt.description?.slice(0, 50) || 'Modifier cette option'
    });
  }

  const optionsMenu = new StringSelectMenuBuilder()
    .setCustomId('ticket_options_action')
    .setPlaceholder('Gérer les options')
    .addOptions(optionItems);

  // Menu 2 : "Configuration des tickets"
  const configMenu = new StringSelectMenuBuilder()
    .setCustomId('ticket_config_action')
    .setPlaceholder('Configuration des tickets')
    .addOptions([
      { label: 'Modifier le salon du panel', value: 'set_channel', emoji: '🏷️' },
      { label: 'Définir le rôle staff', value: 'set_staff_role', emoji: '👥' },
      { label: 'Définir la catégorie par défaut', value: 'set_category', emoji: '📁' },
      { label: 'Max tickets par personne', value: 'set_max', emoji: '🔢' },
      { label: 'Modifier les rôles interdits', value: 'set_forbidden_roles', emoji: '🚫' },
      { label: 'Activer/Désactiver le claim', value: 'toggle_claim', emoji: '❌' },
      { label: 'Suppression automatique des tickets fermés', value: 'toggle_autodelete', emoji: '✂️' },
      { label: 'Autoclaim', value: 'toggle_autoclaim', emoji: '📌' },
      { label: 'Fermer tickets membres ayant quitté', value: 'toggle_close_on_leave', emoji: '🚪' },
      { label: 'Bouton claim', value: 'toggle_claim_button', emoji: '🔘' },
      { label: 'Bouton fermer', value: 'toggle_close_button', emoji: '✂️' },
      { label: 'Transcript MP', value: 'toggle_transcript_dm', emoji: '📌' }
    ]);

  const validateBtn = new ButtonBuilder()
    .setCustomId('ticket_config_validate')
    .setLabel('✅ Valider')
    .setStyle(ButtonStyle.Success);

  return [
    new ActionRowBuilder().addComponents(optionsMenu),
    new ActionRowBuilder().addComponents(configMenu),
    new ActionRowBuilder().addComponents(validateBtn)
  ];
}

export default {
  name: 'ticket',
  async execute(message, args) {
    if (!message.member.permissions.has('Administrator')) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission administrateur requise.')
      ]});
    }

    const sub = (args[0] || '').toLowerCase();

    if (!sub) {
      const cfg = getGuildConfig(message.guild.id);
      return message.channel.send({
        embeds: [buildTicketConfigEmbed(cfg)],
        components: buildMainComponents(cfg)
      });
    }

    const ticket = getTicket(message.guild.id, message.channel.id);
    if (!ticket) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Cette commande doit être utilisée dans un ticket.')
    ]});

    if (sub === 'claim') {
      if (ticket.claimedBy) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Ticket déjà claim.')
      ]});
      updateTicket(message.guild.id, message.channel.id, { claimedBy: message.author.id });
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setDescription(`✅ Ticket claim par <@${message.author.id}>.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (sub === 'close') {
      updateTicket(message.guild.id, message.channel.id, { closed: true });
      await message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF).setDescription('🔒 Ticket fermé. Suppression dans 5 secondes...')
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
      setTimeout(() => message.channel.delete().catch(() => {}), 5000);
      return;
    }

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+ticket`, `+ticket claim` ou `+ticket close`')
    ]});
  }
};
