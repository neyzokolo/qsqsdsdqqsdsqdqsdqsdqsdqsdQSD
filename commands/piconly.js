import { EmbedBuilder } from 'discord.js';

export default {
  name: 'piconly',
  async execute(message) {
    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setDescription('🖼️ Salon photo configuré.')
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};


