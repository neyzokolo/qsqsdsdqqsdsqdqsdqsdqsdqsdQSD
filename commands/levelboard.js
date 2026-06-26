import { EmbedBuilder } from 'discord.js';
import { getLeaderboard } from '../utils/leveling.js';

export default {
  name: 'levelboard',
  async execute(message, args, client) {
    const targetLevel = parseInt(args[0]);
    const lb = getLeaderboard(message.guild.id);

    if (!lb.length) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF9900).setDescription('⚠️ Aucune donnée de leveling sur ce serveur.')
    ]});

    // Filtre par niveau si spécifié
    const filtered = targetLevel
      ? lb.filter(e => e.level >= targetLevel)
      : lb;

    if (!filtered.length) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF9900)
        .setDescription(`⚠️ Aucun membre n'a atteint le niveau **${targetLevel}**.`)
    ]});

    const medals = ['🥇', '🥈', '🥉'];
    const lines = await Promise.all(filtered.slice(0, 20).map(async (entry, i) => {
      const user = await client.users.fetch(entry.userId).catch(() => null);
      const name = user ? user.tag : `ID: ${entry.userId}`;
      const medal = medals[i] || `\`${i + 1}\``;
      return `${medal} **${name}** — Niveau **${entry.level}** | XP: **${entry.xp}**`;
    }));

    const title = targetLevel
      ? `📈 Membres niveau ${targetLevel}+ — ${message.guild.name}`
      : `📈 Levelboard — ${message.guild.name}`;

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle(title)
        .setDescription(lines.join('\n'))
        .setFooter({ text: `${filtered.length} membre(s) trouvé(s)` })
        .setTimestamp()
    ]});
  }
};
