import { EmbedBuilder } from 'discord.js';
export default {
  name: 'voiceallkick',
  async execute(message) {
    const channel = message.member.voice.channel;
    if (!channel) return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('❌ Tu dois être en vocal.')] });

    channel.members.forEach(member => {
      member.voice.disconnect();
    });

    message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('👢 Tous les membres ont été expulsés du vocal.')] });
  }
};

