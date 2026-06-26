import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

const defaultEmbed = {
  enabled: false,
  channelId: null,
  title: 'Au revoir !',
  description: '**{username}** vient de quitter **{server}**.\nNous sommes désormais **{membercount}** membres.',
  color: 0xFF0000,
  thumbnail: true,
  footer: '© SupremeBots'
};

export default {
  name: 'leave-embed',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Gérer le serveur" requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.leaveEmbed) cfg.leaveEmbed = { ...defaultEmbed };

    const sub = (args[0] || '').toLowerCase();

    if (!sub) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('⚙️ Leave Embed')
          .addFields(
            { name: 'Statut', value: cfg.leaveEmbed.enabled ? '🟢 Activé' : '🔴 Désactivé', inline: true },
            { name: 'Salon',  value: cfg.leaveEmbed.channelId ? `<#${cfg.leaveEmbed.channelId}>` : 'Non défini', inline: true },
            { name: 'Description', value: cfg.leaveEmbed.description || 'Aucune', inline: false }
          )
          .setDescription('**Variables:** `{user}` `{username}` `{server}` `{membercount}`\n**Usage:** `+leave-embed on/off` / `+leave-embed set` / `+leave-embed reset` / `+leave-embed test`')
          .setFooter({ text: '© SupremeBots' })
      ]});
    }

    if (sub === 'on') {
      const channelId = cfg.leaveEmbed.channelId || cfg.leavechannel?.channelId;
      if (!channelId) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Configure d\'abord un salon avec `+leavechannel #salon`.')
      ]});
      cfg.leaveEmbed.enabled = true;
      cfg.leaveEmbed.channelId = channelId;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287).setDescription('✅ Leave embed **activé**.').setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (sub === 'off') {
      cfg.leaveEmbed.enabled = false;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('🔴 Leave embed **désactivé**.').setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (sub === 'reset') {
      cfg.leaveEmbed = { ...defaultEmbed, channelId: cfg.leaveEmbed.channelId };
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287).setDescription('✅ Leave embed réinitialisé.').setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (sub === 'test') {
      const ch = cfg.leaveEmbed.channelId ? message.guild.channels.cache.get(cfg.leaveEmbed.channelId) : message.channel;
      const embed = buildLeaveEmbed(cfg.leaveEmbed, message.member, message.guild);
      await ch.send({ embeds: [embed] });
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287).setDescription(`✅ Test envoyé dans ${ch}.`).setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (sub === 'set') {
      const channel = message.mentions.channels.first() || message.channel;
      cfg.leaveEmbed.channelId = channel.id;
      cfg.leaveEmbed.enabled = true;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287).setDescription(`✅ Leave embed activé dans ${channel}.`).setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+leave-embed on/off/set/reset/test`')
    ]});
  }
};

export function buildLeaveEmbed(config, member, guild) {
  const replace = (str) => str
    ?.replace(/{user}/g, `<@${member.id}>`)
    ?.replace(/{username}/g, member.user.username)
    ?.replace(/{server}/g, guild.name)
    ?.replace(/{membercount}/g, guild.memberCount);

  const embed = new EmbedBuilder().setColor(config.color || 0xFF0000);
  if (config.title) embed.setTitle(replace(config.title));
  if (config.description) embed.setDescription(replace(config.description));
  if (config.footer) embed.setFooter({ text: replace(config.footer) });
  if (config.thumbnail) embed.setThumbnail(member.user.displayAvatarURL({ size: 256 }));
  embed.setTimestamp();
  return embed;
}
