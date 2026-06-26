import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'ghostjoin',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Gérer le serveur" requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.ghostjoin) cfg.ghostjoin = { enabled: false, channelIds: [], threshold: 30 };

    const sub = (args[0] || '').toLowerCase();

    if (!sub || sub === 'list') {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('👻 Ghostjoin')
          .addFields(
            { name: 'Statut', value: cfg.ghostjoin.enabled ? '🟢 Activé' : '🔴 Désactivé', inline: true },
            { name: 'Seuil', value: `${cfg.ghostjoin.threshold}s`, inline: true },
            { name: 'Salons de log', value: cfg.ghostjoin.channelIds.length ? cfg.ghostjoin.channelIds.map(id => `<#${id}>`).join(', ') : 'Aucun', inline: false }
          )
          .setDescription('**Usage:**\n`+ghostjoin add [#salon]` — active et définit le salon de log\n`+ghostjoin remove [#salon]` — retire un salon\n`+ghostjoin list` — affiche la config')
          .setFooter({ text: '© SupremeBots' })
      ]});
    }

    if (sub === 'add') {
      const channel = message.mentions.channels.first() || message.channel;
      if (!cfg.ghostjoin.channelIds.includes(channel.id)) cfg.ghostjoin.channelIds.push(channel.id);
      cfg.ghostjoin.enabled = true;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription(`Le channel ${channel} est désormais un channel ghostjoin.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (sub === 'remove') {
      const channel = message.mentions.channels.first() || message.channel;
      cfg.ghostjoin.channelIds = cfg.ghostjoin.channelIds.filter(id => id !== channel.id);
      if (!cfg.ghostjoin.channelIds.length) cfg.ghostjoin.enabled = false;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF4444)
          .setDescription(`✅ ${channel} retiré des logs ghostjoin.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+ghostjoin add/remove/list [#salon]`')
    ]});
  }
};
