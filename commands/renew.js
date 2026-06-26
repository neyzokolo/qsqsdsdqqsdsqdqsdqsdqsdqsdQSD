import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';

export default {
  name: 'renew',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.ManageChannels)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Gérer les salons" requise.')
      ]});
    }

    const target = message.mentions.channels.first() || message.channel;

    // Sauvegarde les infos du salon
    const data = {
      name: target.name,
      type: target.type,
      topic: target.topic || null,
      nsfw: target.nsfw || false,
      rateLimitPerUser: target.rateLimitPerUser || 0,
      position: target.position,
      parent: target.parentId || null,
      permissionOverwrites: target.permissionOverwrites.cache.map(o => ({
        id: o.id,
        type: o.type,
        allow: o.allow.toArray(),
        deny: o.deny.toArray()
      }))
    };

    // Supprime et recrée
    await target.delete(`Renew par ${message.author.tag}`).catch(() => null);

    const newChannel = await message.guild.channels.create({
      name: data.name,
      type: data.type,
      topic: data.topic,
      nsfw: data.nsfw,
      rateLimitPerUser: data.rateLimitPerUser,
      parent: data.parent,
      permissionOverwrites: data.permissionOverwrites,
      reason: `Renew par ${message.author.tag}`
    }).catch(() => null);

    if (!newChannel) return;

    // Remet à la bonne position
    await newChannel.setPosition(data.position).catch(() => {});

    await newChannel.send({ embeds: [
      new EmbedBuilder().setColor(0x57F287)
        .setTitle('✅ Salon recréé')
        .setDescription(`Le salon **${data.name}** a été recréé avec succès.`)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
