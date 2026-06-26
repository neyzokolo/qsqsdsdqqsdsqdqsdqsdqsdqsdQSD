import { EmbedBuilder } from 'discord.js';

export default {
  name: 'automods',
  async execute(message, args) {
    const state = args[0];
    if (!['on', 'off'].includes(state)) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+automods on/off`')
    ]});

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setDescription(`🤖 Automod: \`${state}\``)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};


