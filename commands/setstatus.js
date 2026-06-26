import { EmbedBuilder } from 'discord.js';
export default {
  name: 'setstatus',
  async execute(message, args, client) {
    const text = args.join(' ');
    if (!text) return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('❌ Mets un statut.')] });

    client.user.setActivity(text);
    message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('✅ Statut modifié.')] });
  }
};

