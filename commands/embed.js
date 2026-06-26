import {
  PermissionFlagsBits, EmbedBuilder,
  ActionRowBuilder, ButtonBuilder, ButtonStyle,
  StringSelectMenuBuilder
} from 'discord.js';

export default {
  name: 'embed',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.ManageMessages)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Gérer les messages" requise.')
      ]});
    }

    const targetChannel = message.mentions.channels.first() || message.channel;

    const preview = {
      title: null,
      description: 'Contenu de l\'embed...',
      color: 0x2B5CFF,
      footer: null,
      image: null,
      thumbnail: null,
      author: null,
      url: null,
      timestamp: false,
      fields: [],
      extraMessage: null,
      urlButtons: [],
      channelId: targetChannel.id
    };

    if (!global.embedPreviews) global.embedPreviews = {};

    const buildEmbed = (p) => {
      const e = new EmbedBuilder().setColor(p.color);
      if (p.title) e.setTitle(p.title);
      if (p.url) e.setURL(p.url);
      if (p.description) e.setDescription(p.description);
      if (p.author) e.setAuthor({ name: p.author });
      if (p.footer) e.setFooter({ text: p.footer });
      if (p.image) e.setImage(p.image);
      if (p.thumbnail) e.setThumbnail(p.thumbnail);
      if (p.timestamp) e.setTimestamp();
      if (p.fields?.length) e.addFields(p.fields);
      return e;
    };

    const buildComponents = (id) => {
      const select = new StringSelectMenuBuilder()
        .setCustomId(`embed_select_${id}`)
        .setPlaceholder('Clique ici pour modifier l\'embed')
        .addOptions([
          { label: 'Modifier le titre',         value: 'title',       emoji: '✏️' },
          { label: 'Modifier la description',   value: 'desc',        emoji: '💬' },
          { label: 'Ajouter un Field',          value: 'add_field',   emoji: '➕' },
          { label: 'Retirer un Field',          value: 'del_field',   emoji: '➖' },
          { label: 'Modifier le thumbnail',     value: 'thumb',       emoji: '🏷️' },
          { label: 'Modifier l\'image',         value: 'image',       emoji: '🖼️' },
          { label: 'Modifier la couleur',       value: 'color',       emoji: '🔴' },
          { label: 'Modifier le footer',        value: 'footer',      emoji: '🔻' },
          { label: 'Modifier l\'auteur',        value: 'author',      emoji: '🔶' },
          { label: 'Modifier l\'URL',           value: 'url',         emoji: '➡️' },
          { label: 'Modifier le timestamp',     value: 'timestamp',   emoji: '🕐' },
          { label: 'Copier un embed existant',  value: 'copy',        emoji: '📤' },
          { label: 'Ajouter un message à l\'embed', value: 'extra_msg', emoji: '✍️' },
          { label: 'Ajouter un bouton d\'url', value: 'url_button',  emoji: '📧' },
        ]);

      const buttons = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId(`embed_send_${id}`).setLabel('📤 Envoyer').setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId(`embed_cancel_${id}`).setLabel('❌ Annuler').setStyle(ButtonStyle.Danger),
      );

      return [
        new ActionRowBuilder().addComponents(select),
        buttons
      ];
    };

    const panel = await message.channel.send({
      embeds: [buildEmbed(preview)],
      components: buildComponents('tmp')
    });

    global.embedPreviews[panel.id] = { ...preview, messageId: panel.id, authorId: message.author.id };
    await panel.edit({ components: buildComponents(panel.id) });

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setDescription(`✅ Constructeur d'embed ouvert. Utilise le menu pour personnaliser.\nL'embed sera envoyé dans <#${targetChannel.id}>.`)
    ]});
  }
};
