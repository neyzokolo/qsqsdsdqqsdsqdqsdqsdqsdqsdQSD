import { EmbedBuilder } from 'discord.js';

export default {
  name: 'prevname',
  async execute(message, args, client) {
    const user = message.mentions.users.first()
      || (args[0] ? await client.users.fetch(args[0]).catch(() => null) : null)
      || message.author;

    if (!global.prevNames) global.prevNames = {};
    const history = global.prevNames[user.id] || [];

    if (!history.length) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF9900)
        .setDescription(`⚠️ Aucun ancien pseudo enregistré pour **${user.tag}**.`)
    ]});

    const lines = history.map((entry, i) =>
      `\`${i + 1}\` **${entry.name}** — <t:${Math.floor(entry.changedAt / 1000)}:R>`
    ).join('\n');

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle(`📝 Anciens pseudos de ${user.tag}`)
        .setThumbnail(user.displayAvatarURL())
        .setDescription(lines)
        .setFooter({ text: `${history.length} entrée(s)` })
        .setTimestamp()
    ]});
  }
};
