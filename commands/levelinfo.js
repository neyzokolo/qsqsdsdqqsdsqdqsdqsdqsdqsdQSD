import { EmbedBuilder } from 'discord.js';
import { getXpNeeded } from '../utils/leveling.js';

export default {
  name: 'levelinfo',
  async execute(message, args) {
    const level = parseInt(args[0]);
    if (!level || level < 1) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Précise un niveau valide.\n**Usage:** `+levelinfo <niveau>`')
    ]});

    if (level > 1000) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Niveau trop élevé (max: 1000).')
    ]});

    // XP total cumulé pour atteindre ce niveau
    let totalXp = 0;
    for (let i = 0; i < level; i++) totalXp += getXpNeeded(i);

    const xpForThisLevel = getXpNeeded(level - 1);
    const xpForNextLevel = getXpNeeded(level);

    // Estimation du nombre de messages (~15 XP/message en moyenne)
    const avgXp = 15;
    const msgsToReach = Math.ceil(totalXp / avgXp);
    const msgsForNext = Math.ceil(xpForNextLevel / avgXp);

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle(`📊 Niveau ${level}`)
        .addFields(
          { name: '📈 XP pour atteindre ce niveau', value: `**${totalXp.toLocaleString()}** XP total`, inline: false },
          { name: '⬆️ XP requis pour ce palier',    value: `**${xpForThisLevel}** XP`, inline: true },
          { name: '⬆️ XP pour le niveau suivant',   value: `**${xpForNextLevel}** XP`, inline: true },
          { name: '💬 Messages estimés pour atteindre ce niveau', value: `~**${msgsToReach.toLocaleString()}** messages`, inline: false },
          { name: '💬 Messages pour passer au niveau suivant', value: `~**${msgsForNext}** messages`, inline: false },
        )
        .setFooter({ text: 'Basé sur une moyenne de 15 XP/message' })
        .setTimestamp()
    ]});
  }
};
