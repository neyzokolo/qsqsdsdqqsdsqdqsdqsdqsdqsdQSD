import { PermissionFlagsBits, EmbedBuilder } from 'discord.js';

// +addemoji <emoji_ou_url> [nom]
export default {
  name: 'addemoji',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.ManageGuildExpressions)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Gérer les expressions" requise.')
      ]});
    }

    // Récupère l'emoji custom mentionné ou une URL en argument
    const emojiMatch = args[0]?.match(/^<a?:(\w+):(\d+)>$/);
    const attachment = message.attachments.first();
    const unicodeEmoji = args[0] && !args[0].startsWith('http') && !emojiMatch ? args[0] : null;
    let imageUrl = null;
    let name = null;

    if (emojiMatch) {
      // Emoji Discord custom existant → on le copie
      const animated = args[0].startsWith('<a:');
      const emojiName = emojiMatch[1];
      const emojiId = emojiMatch[2];
      imageUrl = `https://cdn.discordapp.com/emojis/${emojiId}.${animated ? 'gif' : 'png'}`;
      name = args[1] || emojiName;
    } else if (attachment) {
      // Image en pièce jointe
      imageUrl = attachment.url;
      name = args[0] || attachment.name?.split('.')[0] || 'emoji';
    } else if (args[0]?.startsWith('http')) {
      // URL directe
      imageUrl = args[0];
      name = args[1] || 'emoji';
    } else if (unicodeEmoji) {
      // Emoji Unicode natif → on récupère l'image via twemoji
      const codePoint = [...unicodeEmoji].map(c => c.codePointAt(0).toString(16)).join('-');
      imageUrl = `https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/${codePoint}.png`;
      name = args[1] || 'emoji';
    } else {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setTitle('➕ Ajouter un émoji')
          .setDescription(
            '**Usage :**\n' +
            '`+addemoji <emoji> [nom]` — copier un emoji existant\n' +
            '`+addemoji <url> <nom>` — depuis une URL\n' +
            '`+addemoji <nom>` + image en pièce jointe'
          )
      ]});
    }

    // Nettoie le nom (lettres, chiffres, underscores uniquement)
    name = name.replace(/[^a-zA-Z0-9_]/g, '_').slice(0, 32);
    if (name.length < 2) name = `emoji_${name}`;

    try {
      const emoji = await message.guild.emojis.create({ attachment: imageUrl, name });
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('✅ Émoji ajouté')
          .setDescription(`L'émoji ${emoji} \`:${emoji.name}:\` a été ajouté au serveur.`)
          .setThumbnail(emoji.imageURL())
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    } catch (err) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription(`❌ Impossible d'ajouter l'émoji : \`${err.message}\``)
      ]});
    }
  }
};
