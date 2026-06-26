import { EmbedBuilder } from 'discord.js';

const SUPPORT_LINK = process.env.SUPPORT_LINK || 'https://discord.gg/supremebot';

export default {
  name: 'support',
  async execute(message) {
    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle('💬 Serveur de support')
        .setDescription(`Rejoins notre serveur de support pour obtenir de l'aide !\n\n🔗 **${SUPPORT_LINK}**`)
        .setFooter({ text: '© SupremeBots' })
        .setTimestamp()
    ]});
  }
};
