import { EmbedBuilder } from 'discord.js';
export default {
  name: 'showpic',
  async execute(message) {
    message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('👁️ Snipe photo activé.')] });
  }
};

