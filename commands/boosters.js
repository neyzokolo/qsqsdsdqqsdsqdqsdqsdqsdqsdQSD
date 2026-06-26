import { EmbedBuilder } from 'discord.js';

export default {
  name: 'boosters',
  async execute(message) {
    await message.guild.members.fetch();
    const boosters = message.guild.members.cache
      .filter(m => m.premiumSince)
      .sort((a, b) => a.premiumSince - b.premiumSince);

    if (!boosters.size) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF9900).setDescription('⚠️ Aucun booster sur ce serveur.')
    ]});

    const lines = boosters.map((m, i) =>
      `\`${String(i + 1).padStart(2, '0')}\` **${m.user.tag}** — boost depuis <t:${Math.floor(m.premiumSince / 1000)}:R>`
    ).join('\n');

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF73FA)
        .setTitle(`💎 Boosters — ${message.guild.name}`)
        .setDescription(lines)
        .setFooter({ text: `${boosters.size} booster(s)` })
        .setTimestamp()
    ]});
  }
};
