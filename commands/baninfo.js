import { EmbedBuilder } from 'discord.js';

export default {
  name: 'baninfo',
  async execute(message, args) {
    const id = args[0]?.replace(/[<@>]/g, '');
    if (!id) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+baninfo <ID ou @membre>`')
    ]});

    try {
      const ban = await message.guild.bans.fetch(id);

      return message.channel.send({ embeds: [
        new EmbedBuilder()
          .setColor(0x2B5CFF)
          .setTitle('🔨 Informations du ban')
          .setThumbnail(ban.user.displayAvatarURL({ dynamic: true }))
          .addFields(
            { name: 'Utilisateur', value: `${ban.user.tag}`, inline: true },
            { name: 'ID', value: `\`${ban.user.id}\``, inline: true },
            { name: 'Raison', value: ban.reason || 'Aucune raison', inline: false }
          )
          .setFooter({ text: `Par ${message.author.tag}` })
          .setTimestamp()
      ]});
    } catch {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Cet utilisateur n\'est pas banni.')
      ]});
    }
  }
};


