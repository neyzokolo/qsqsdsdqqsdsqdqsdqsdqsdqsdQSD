import { EmbedBuilder, PermissionFlagsBits, ChannelType } from 'discord.js';

export default {
  name: 'sync',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.ManageChannels)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Gérer les salons" requise.')
      ]});
    }

    const input = args[0]?.toLowerCase();
    if (!input) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription('❌ Usage:\n`+sync all` — synchronise tous les salons avec leur catégorie\n`+sync #salon` — synchronise un salon avec sa catégorie\n`+sync <id_catégorie>` — synchronise tous les salons d\'une catégorie')
    ]});

    // +sync all
    if (input === 'all') {
      const status = await message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF).setDescription('⏳ Synchronisation de tous les salons en cours...')
      ]});

      let success = 0, skipped = 0, failed = 0;
      const channels = message.guild.channels.cache.filter(c =>
        c.parent && c.type !== ChannelType.GuildCategory
      );

      for (const [, ch] of channels) {
        await ch.lockPermissions().then(() => success++).catch(() => failed++);
      }

      skipped = message.guild.channels.cache.filter(c => !c.parent && c.type !== ChannelType.GuildCategory).size;

      return status.edit({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setTitle('✅ Sync terminé')
          .addFields(
            { name: '✅ Synchronisés', value: `${success}`, inline: true },
            { name: '⏭️ Sans catégorie', value: `${skipped}`, inline: true },
            { name: '❌ Échecs', value: `${failed}`, inline: true }
          )
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +sync #salon (mention)
    const mentionedChannel = message.mentions.channels.first();
    if (mentionedChannel) {
      if (!mentionedChannel.parent) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Ce salon n\'appartient à aucune catégorie.')
        ]});
      }
      await mentionedChannel.lockPermissions().catch(() => null);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setTitle('✅ Salon synchronisé')
          .setDescription(`${mentionedChannel} a été synchronisé avec la catégorie **${mentionedChannel.parent.name}**.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +sync <id catégorie>
    const category = message.guild.channels.cache.get(input);
    if (!category || category.type !== ChannelType.GuildCategory) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Catégorie introuvable. Fournis un ID de catégorie valide.')
      ]});
    }

    const children = message.guild.channels.cache.filter(c => c.parentId === category.id);
    if (!children.size) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF9900).setDescription(`⚠️ Aucun salon dans la catégorie **${category.name}**.`)
    ]});

    const status = await message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF).setDescription(`⏳ Synchronisation de **${children.size}** salons avec **${category.name}**...`)
    ]});

    let success = 0, failed = 0;
    for (const [, ch] of children) {
      await ch.lockPermissions().then(() => success++).catch(() => failed++);
    }

    return status.edit({ embeds: [
      new EmbedBuilder().setColor(0x57F287)
        .setTitle('✅ Catégorie synchronisée')
        .setDescription(`Catégorie : **${category.name}**`)
        .addFields(
          { name: '✅ Synchronisés', value: `${success}`, inline: true },
          { name: '❌ Échecs', value: `${failed}`, inline: true }
        )
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
