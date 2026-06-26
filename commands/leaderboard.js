import { EmbedBuilder } from 'discord.js';
import { getGuildConfig } from '../utils/store.js';
import { getLeaderboard } from '../utils/leveling.js';

export default {
  name: 'leaderboard',
  async execute(message, args, client) {

    // +leaderboard level
    if ((args[0] || '').toLowerCase() === 'level') {
      const lb = getLeaderboard(message.guild.id);
      if (!lb.length) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF9900).setDescription('⚠️ Aucune donnée de leveling sur ce serveur.')
      ]});

      const medals = ['🥇', '🥈', '🥉'];
      const lines = await Promise.all(lb.slice(0, 15).map(async (entry, i) => {
        const user = await client.users.fetch(entry.userId).catch(() => null);
        const name = user ? user.tag : `ID: ${entry.userId}`;
        const medal = medals[i] || `\`${i + 1}\``;
        return `${medal} **${name}** — Niveau **${entry.level}** | XP: **${entry.xp}**`;
      }));

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle(`📈 Leaderboard Leveling — ${message.guild.name}`)
          .setDescription(lines.join('\n'))
          .setFooter({ text: `Top ${Math.min(lb.length, 15)} membres` })
          .setTimestamp()
      ]});
    }
    const cfg = getGuildConfig(message.guild.id);
    const tracker = global.inviteTracker?.[message.guild.id] || {};
    const bonus = cfg.inviteBonus || {};

    if (!Object.keys(tracker).length && !Object.keys(bonus).length) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF9900).setDescription('⚠️ Aucune invitation trackée sur ce serveur.')
    ]});

    // Calcule le total pour chaque inviteur
    const totals = {};
    for (const [userId, data] of Object.entries(tracker)) {
      const b = bonus[userId] || 0;
      totals[userId] = (data.regular || 0) + b - (data.left || 0) - (data.fake || 0);
    }
    // Ajoute les bonus sans invitations réelles
    for (const [userId, b] of Object.entries(bonus)) {
      if (!totals[userId]) totals[userId] = b;
    }

    const sorted = Object.entries(totals)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 15);

    if (!sorted.length) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF9900).setDescription('⚠️ Aucune donnée d\'invitation disponible.')
    ]});

    const medals = ['🥇', '🥈', '🥉'];
    const lines = await Promise.all(sorted.map(async ([userId, total], i) => {
      const user = await client.users.fetch(userId).catch(() => null);
      const name = user ? user.tag : `ID: ${userId}`;
      const medal = medals[i] || `\`${i + 1}\``;
      return `${medal} **${name}** — **${total}** invitation(s)`;
    }));

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle(`🏆 Leaderboard invitations — ${message.guild.name}`)
        .setDescription(lines.join('\n'))
        .setFooter({ text: `Top ${sorted.length} inviteurs` })
        .setTimestamp()
    ]});
  }
};
