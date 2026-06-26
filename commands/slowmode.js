import { EmbedBuilder } from 'discord.js';

export default {
  name: 'slowmode',
  async execute(message, args) {
    const time = parseInt(args[0]);
    if (isNaN(time)) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Mets un nombre en secondes.')
    ]});

    await message.channel.setRateLimitPerUser(time);
    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setDescription(`🐢 Slowmode: \`${time}s\``)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};


