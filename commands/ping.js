import { EmbedBuilder } from 'discord.js';

export default {
  name: 'ping',
  async execute(message, args, client) {
    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setDescription(`🏓 Pong! \`${client.ws.ping}ms\``)
        .setTimestamp()
    ]});
  }
};


