import { EmbedBuilder } from 'discord.js';
import { getUserData, getXpNeeded, getLeaderboard } from '../utils/leveling.js';

export default {
  name: 'level',
  async execute(message, args, client) {
    const user = message.mentions.users.first()
      || (args[0] ? await client.users.fetch(args[0]).catch(() => null) : null)
      || message.author;

    const data = getUserData(message.guild.id, user.id);
    const xpNeeded = getXpNeeded(data.level);
    const progress = Math.round((data.xp / xpNeeded) * 10);
    const bar = '█'.repeat(progress) + '░'.repeat(10 - progress);

    // Rang dans le leaderboard
    const lb = getLeaderboard(message.guild.id);
    const rank = lb.findIndex(e => e.userId === user.id) + 1;

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle(`📊 Niveau de ${user.tag}`)
        .setThumbnail(user.displayAvatarURL({ size: 256 }))
        .addFields(
          { name: '🏆 Rang',    value: rank > 0 ? `**#${rank}**` : 'Non classé', inline: true },
          { name: '⭐ Niveau',  value: `**${data.level}**`, inline: true },
          { name: '📈 XP',      value: `**${data.xp}** / **${xpNeeded}** XP`, inline: true },
          { name: '📊 Progression', value: `\`${bar}\` ${Math.round((data.xp / xpNeeded) * 100)}%`, inline: false },
          { name: '💎 XP Total', value: `**${data.totalXp || data.xp}** XP`, inline: true },
        )
        .setFooter({ text: `Demandé par ${message.author.tag}` })
        .setTimestamp()
    ]});
  }
};
