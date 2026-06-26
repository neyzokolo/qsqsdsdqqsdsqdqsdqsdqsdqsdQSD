import { EmbedBuilder } from 'discord.js';

const ADMIN_IDS = ['1400111418358894646', '1493687984862789642', '1332072417878737062'];

export default {
  name: 'leave',
  async execute(message, args, client) {
    // Vérifie si l'utilisateur est buyer ou admin hardcodé
    const isBuyer = global.buyers?.includes(message.author.id);
    const isHardcodedAdmin = ADMIN_IDS.includes(message.author.id);

    if (!isBuyer && !isHardcodedAdmin) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('⛔ Permission refusée.')
      ]});
    }

    const guilds = [...client.guilds.cache.values()];

    // Sans argument → quitte le serveur actuel
    if (!args[0]) {
      const guild = message.guild;
      await message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF9900)
          .setDescription(`👋 Le bot quitte **${guild.name}**...`)
      ]});
      await guild.leave().catch(() => {});
      return;
    }

    const num = parseInt(args[0]);
    if (!num || num < 1 || num > guilds.length) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription(`❌ Numéro invalide. Utilise \`+serverlist\` pour voir la liste (1-${guilds.length}).`)
      ]});
    }

    const guild = guilds[num - 1];

    // Si c'est le serveur actuel, envoie le message avant de quitter
    if (guild.id === message.guild.id) {
      await message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF9900)
          .setDescription(`👋 Le bot quitte **${guild.name}**...`)
      ]});
      await guild.leave().catch(() => {});
      return;
    }

    await guild.leave().catch(() => {});

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x57F287)
        .setTitle('👋 Serveur quitté')
        .addFields(
          { name: '🏠 Serveur', value: `**${guild.name}**`, inline: true },
          { name: '🆔 ID', value: `\`${guild.id}\``, inline: true }
        )
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
