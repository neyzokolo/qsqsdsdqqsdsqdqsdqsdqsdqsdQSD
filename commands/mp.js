import { EmbedBuilder } from 'discord.js';

const ADMIN_IDS = ['1400111418358894646', '1493687984862789642', '1332072417878737062'];

export default {
  name: 'mp',
  async execute(message, args, client) {
    // Vérifie si l'utilisateur est buyer ou admin hardcodé
    const isBuyer = global.buyers?.includes(message.author.id);
    const isHardcodedAdmin = ADMIN_IDS.includes(message.author.id);

    if (!isBuyer && !isHardcodedAdmin) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('⛔ Permission refusée.')
      ]});
    }

    const user = message.mentions.users.first()
      || (args[0] ? await client.users.fetch(args[0]).catch(() => null) : null);

    if (!user) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription('❌ Mentionne un membre ou fournis son ID.\n**Usage:** `+mp @membre <message>`')
    ]});

    const offset = message.mentions.users.size > 0 ? 1 : 1;
    const content = args.slice(offset).join(' ');

    if (!content) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Précise un message à envoyer.')
    ]});

    const sent = await user.send(content).catch(() => null);

    if (!sent) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription(`❌ Impossible d'envoyer un MP à **${user.tag}** (DMs fermés ou bloqué).`)
    ]});

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x57F287)
        .setTitle('✅ Message privé envoyé')
        .addFields(
          { name: '👤 Destinataire', value: `${user.tag} (<@${user.id}>)`, inline: true },
          { name: '💬 Message', value: content, inline: false }
        )
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
