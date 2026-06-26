import { EmbedBuilder } from 'discord.js';
export default {
  name: 'voicemove',
  async execute(message, args) {
    const member = message.mentions.members.first();
    const channel = message.mentions.channels.first();

    if (!member || !channel) return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('❌ Usage: +voicemove @membre #vocal')] });

    await member.voice.setChannel(channel);
    message.channel.send(`🔊 ${member.user.tag} déplacé.`);
  }
};

