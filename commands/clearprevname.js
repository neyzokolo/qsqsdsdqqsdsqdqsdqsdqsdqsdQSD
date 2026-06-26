import { EmbedBuilder } from 'discord.js';

export default {
  name: 'clearprevname',
  async execute(message) {
    if (!global.prevNames) global.prevNames = {};

    if (!global.prevNames[message.author.id]?.length) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF9900).setDescription('⚠️ Tu n\'as aucun ancien pseudo enregistré.')
    ]});

    global.prevNames[message.author.id] = [];

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x57F287)
        .setDescription('✅ Tes anciens pseudos ont été supprimés.')
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
