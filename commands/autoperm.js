import { EmbedBuilder } from 'discord.js';

export default {
  name: 'autoperm',
  async execute(message) {
    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setDescription('⚙️ Permissions automatiques configurées.')
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};


