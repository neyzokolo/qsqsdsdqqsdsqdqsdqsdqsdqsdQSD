import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

const defaultEmbed = {
  enabled: false,
  channelId: null,
  title: 'Bienvenue !',
  description: 'Bienvenue {user} sur **{server}** !\nTu es le membre numéro **{membercount}**.',
  color: 0x2B5CFF,
  thumbnail: true,
  footer: '© SupremeBots'
};

export default {
  name: 'join-embed',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Gérer le serveur" requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.joinEmbed) cfg.joinEmbed = { ...defaultEmbed };

    const sub = (args[0] || '').toLowerCase();

    if (!sub) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('⚙️ Join Embed')
          .addFields(
            { name: 'Statut',  value: cfg.joinEmbed.enabled ? '🟢 Activé' : '🔴 Désactivé', inline: true },
            { name: 'Salon',   value: cfg.joinEmbed.channelId ? `<#${cfg.joinEmbed.channelId}>` : 'Non défini', inline: true },
            { name: 'Titre',   value: cfg.joinEmbed.title || 'Aucun', inline: false },
            { name: 'Description', value: cfg.joinEmbed.description || 'Aucune', inline: false }
          )
          .setDescription('**Variables:** `{user}` `{username}` `{server}` `{membercount}`\n**Usage:** `+join-embed on/off` / `+join-embed set` / `+join-embed reset` / `+join-embed test`')
          .setFooter({ text: '© SupremeBots' })
      ]});
    }

    if (sub === 'on') {
      const channelId = cfg.joinEmbed.channelId || cfg.joinchannel?.channelId;
      if (!channelId) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Configure d\'abord un salon avec `+joinchannel #salon`.')
      ]});
      cfg.joinEmbed.enabled = true;
      cfg.joinEmbed.channelId = channelId;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287).setDescription('✅ Join embed **activé**.').setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (sub === 'off') {
      cfg.joinEmbed.enabled = false;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('🔴 Join embed **désactivé**.').setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (sub === 'reset') {
      cfg.joinEmbed = { ...defaultEmbed, channelId: cfg.joinEmbed.channelId };
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287).setDescription('✅ Join embed réinitialisé aux valeurs par défaut.').setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (sub === 'test') {
      const ch = cfg.joinEmbed.channelId ? message.guild.channels.cache.get(cfg.joinEmbed.channelId) : message.channel;
      const embed = buildJoinEmbed(cfg.joinEmbed, message.member, message.guild);
      await ch.send({ embeds: [embed] });
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287).setDescription(`✅ Test envoyé dans ${ch}.`).setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (sub === 'set') {
      const channel = message.mentions.channels.first() || message.channel;
      cfg.joinEmbed.channelId = channel.id;
      cfg.joinEmbed.enabled = true;
      saveGuildConfig(message.guild.id, cfg);

      // Ouvre le constructeur d'embed pour le join-embed
      const setupId = `je_${message.id}`;
      if (!global.joinEmbedSetups) global.joinEmbedSetups = {};
      global.joinEmbedSetups[setupId] = {
        guildId: message.guild.id,
        authorId: message.author.id,
        channelId: channel.id,
        description: '{user.mention} vient de nous rejoindre pour la {user.joinTimes}e fois, son compte a été créé {user.createdAt}. Il/Elle a été invité(e) par **{inviter.username}** (qui obtient **{invites.total}** invitations). Nous sommes désormais **{guild.memberCount}** !',
        color: 0x2B5CFF,
        title: null,
        footer: null,
        image: null,
        thumbnail: null,
      };

      const { StringSelectMenuBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = await import('discord.js');

      const buildPreviewEmbed = (s) => new EmbedBuilder()
        .setColor(s.color)
        .setDescription(s.description || 'Aucune description')
        .setTitle(s.title || null)
        .setFooter(s.footer ? { text: s.footer } : null)
        .setImage(s.image || null)
        .setThumbnail(s.thumbnail || null);

      const buildSetupComponents = (id) => {
        const select = new StringSelectMenuBuilder()
          .setCustomId(`je_select_${id}`)
          .setPlaceholder('Clique ici pour modifier l\'embed')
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

      const panel = await message.channel.send({
        embeds: [buildPreviewEmbed(global.joinEmbedSetups[setupId])],
        components: buildSetupComponents(setupId)
      });
      global.joinEmbedSetups[setupId].panelId = panel.id;
      return;
    }

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+join-embed on/off/set/reset/test`')
    ]});
  }
};

export function buildJoinEmbed(config, member, guild) {
  const replace = (str) => str
    ?.replace(/{user}/g, `<@${member.id}>`)
    ?.replace(/{username}/g, member.user.username)
    ?.replace(/{server}/g, guild.name)
    ?.replace(/{membercount}/g, guild.memberCount);

  const embed = new EmbedBuilder().setColor(config.color || 0x2B5CFF);
  if (config.title) embed.setTitle(replace(config.title));
  if (config.description) embed.setDescription(replace(config.description));
  if (config.footer) embed.setFooter({ text: replace(config.footer) });
  if (config.thumbnail) embed.setThumbnail(member.user.displayAvatarURL({ size: 256 }));
  embed.setTimestamp();
  return embed;
}
