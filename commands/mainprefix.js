import { EmbedBuilder } from 'discord.js';

const ADMIN_IDS = ['1400111418358894646', '1493687984862789642', '1332072417878737062'];

export default {
  name: 'mainprefix',
  async execute(message, args, client) {
    // Vérifie si l'utilisateur est buyer ou admin hardcodé
    const isBuyer = global.buyers?.includes(message.author.id);
    const isHardcodedAdmin = ADMIN_IDS.includes(message.author.id);

    if (!isBuyer && !isHardcodedAdmin) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('⛔ Permission refusée.')
      ]});
    }

    const prefix = args[0];
    if (!prefix) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription(`❌ Précise un préfixe.\n**Usage:** \`+mainprefix <prefix>\`\n**Préfixe actuel:** \`${client.prefix}\``)
    ]});

    if (prefix.length > 5) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Le préfixe ne peut pas dépasser 5 caractères.')
    ]});

    const old = client.prefix;
    client.prefix = prefix;

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x57F287)
        .setTitle('✅ Préfixe principal modifié')
        .addFields(
          { name: 'Ancien préfixe', value: `\`${old}\``, inline: true },
          { name: 'Nouveau préfixe', value: `\`${prefix}\``, inline: true }
        )
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
