import { EmbedBuilder, ActivityType } from 'discord.js';

const ADMIN_IDS = ['1400111418358894646', '1493687984862789642', '1332072417878737062'];

export default {
  name: 'stream',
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
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Précise un texte.\n**Usage:** `+stream <texte>`')
    ]});

    client.user.setActivity(text, { type: ActivityType.Streaming, url: 'https://twitch.tv/supremebots' });

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x9146FF)
        .setDescription(`✅ Activité définie sur : **streame ${text}**`)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
