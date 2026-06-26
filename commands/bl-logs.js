import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig } from '../utils/store.js';

export default {
  name: 'bl-logs',
  async execute(message, args, client) {
    const cfg = getGuildConfig(message.guild.id);
    const isOwner = message.author.id === message.guild.ownerId;
    const isManager = cfg.managers?.includes(message.author.id);
    if (!isOwner && !isManager && !message.member.permissions.has(PermissionFlagsBits.BanMembers)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission insuffisante.')
      ]});
    }

    if (!global.blLogs) global.blLogs = {};
    const logs = global.blLogs[message.guild.id] || [];

    if (!logs.length) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF9900).setDescription('⚠️ Aucun log de blacklist pour ce serveur.')
    ]});

    // Affiche les 20 derniers logs
    const recent = logs.slice(-20).reverse();
    const lines = recent.map(l => {
      const emoji = l.action === 'BL_ADD' ? '🚫' : '✅';
      const action = l.action === 'BL_ADD' ? 'Blacklisté' : 'Unblacklisté';
      return `${emoji} **${action}** — \`${l.targetTag}\` (\`${l.targetId}\`)\n└ Par **${l.authorTag}** • <t:${Math.floor(l.createdAt / 1000)}:R>`;
    }).join('\n\n');

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle('📋 Logs Blacklist')
        .setDescription(lines)
        .setFooter({ text: `${logs.length} entrée(s) au total • 20 dernières affichées` })
        .setTimestamp()
    ]});
  }
};
