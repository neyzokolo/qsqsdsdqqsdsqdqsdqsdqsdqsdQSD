import { EmbedBuilder } from 'discord.js';

export default {
  name: 'speed',
  async execute(message, args, client) {
    const start = Date.now();
    const msg = await message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF).setDescription('⏳ Calcul de la latence...')
    ]});

    const latency = Date.now() - start;
    const wsLatency = client.ws.ping;

    const getColor = (ms) => ms < 100 ? 0x57F287 : ms < 200 ? 0xFF9900 : 0xFF0000;
    const getEmoji = (ms) => ms < 100 ? '🟢' : ms < 200 ? '🟡' : '🔴';

    return msg.edit({ embeds: [
      new EmbedBuilder().setColor(getColor(latency))
        .setTitle('⚡ Latence du bot')
        .addFields(
          { name: '📨 Latence API', value: `${getEmoji(latency)} **${latency}ms**`, inline: true },
          { name: '🌐 WebSocket', value: `${getEmoji(wsLatency)} **${wsLatency}ms**`, inline: true }
        )
        .setFooter({ text: `Demandé par ${message.author.tag}` })
        .setTimestamp()
    ]});
  }
};
