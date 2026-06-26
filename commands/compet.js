import { EmbedBuilder, ActivityType } from 'discord.js';

const ADMIN_IDS = ['1400111418358894646', '1493687984862789642', '1332072417878737062'];

export default {
  name: 'compet',
  async execute(message, args, client) {
    // Vérifie si l'utilisateur est buyer ou admin hardcodé
    const isBuyer = global.buyers?.includes(message.author.id);
    const isHardcodedAdmin = ADMIN_IDS.includes(message.author.id);

    if (!isBuyer && !isHardcodedAdmin) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('⛔ Permission refusée.')
      ]});
    }

    const text = args.join(' ');
    if (!text) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Précise un texte.\n**Usage:** `+compet <texte>`')
    ]});

    client.user.setActivity(text, { type: ActivityType.Competing });

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x57F287)
        .setDescription(`✅ Activité définie sur : **participant à : ${text}**`)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
