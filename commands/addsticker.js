import { PermissionFlagsBits, EmbedBuilder } from 'discord.js';

// +addsticker <nom> [description] — avec un sticker ou image en pièce jointe
// +addsticker <url> <nom> [description]
export default {
  name: 'addsticker',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.ManageGuildExpressions)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Gérer les expressions" requise.')
      ]});
    }

    const attachment = message.attachments.first();
    const stickers = message.stickers;
    let imageUrl = null;
    let name = null;
    let description = null;

    if (stickers?.size > 0) {
      // Sticker Discord envoyé en pièce jointe
      const sticker = stickers.first();
      imageUrl = sticker.url;
      name = args[0] || sticker.name;
      description = args.slice(1).join(' ') || sticker.description || name;
    } else if (attachment) {
      // Image en pièce jointe
      if (!['image/png', 'image/apng', 'image/gif', 'application/json'].includes(attachment.contentType)) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF0000)
            .setDescription('❌ Format invalide. Utilise un fichier PNG, APNG, GIF ou Lottie (JSON).')
        ]});
      }
      imageUrl = attachment.url;
      name = args[0] || attachment.name?.split('.')[0] || 'sticker';
      description = args.slice(1).join(' ') || name;
    } else if (args[0]?.startsWith('http')) {
      imageUrl = args[0];
      name = args[1] || 'sticker';
      description = args.slice(2).join(' ') || name;
    } else {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setTitle('➕ Ajouter un sticker')
          .setDescription(
            '**Usage :**\n' +
            '`+addsticker <nom>` + image en pièce jointe\n' +
            '`+addsticker <url> <nom> [description]`\n\n' +
            '**Formats acceptés :** PNG, APNG, GIF (max 512KB)'
          )
      ]});
    }

    // Nettoie le nom
    name = name.replace(/[^a-zA-Z0-9_ ]/g, '_').slice(0, 30);
    if (name.length < 2) name = `sticker_${name}`;
    description = (description || name).slice(0, 100);

    try {
      const sticker = await message.guild.stickers.create({
        file: imageUrl,
        name,
        description,
        tags: '✅'
      });

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('✅ Sticker ajouté')
          .setDescription(`Le sticker **${sticker.name}** a été ajouté au serveur.`)
          .setImage(sticker.url)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    } catch (err) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription(`❌ Impossible d'ajouter le sticker : \`${err.message}\``)
      ]});
    }
  }
};
