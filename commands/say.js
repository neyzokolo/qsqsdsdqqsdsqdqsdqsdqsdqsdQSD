import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';

const ADMIN_IDS = ['1400111418358894646', '1493687984862789642', '1332072417878737062'];

export default {
  name: 'say',
  async execute(message, args, client) {
    const isAdmin = ADMIN_IDS.includes(message.author.id);
    const isOwner = message.author.id === message.guild.ownerId;
    const hasPerms = message.member.permissions.has(PermissionFlagsBits.ManageMessages);

    if (!isAdmin && !isOwner && !hasPerms) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission insuffisante.')
      ]});
    }

    const content = args.join(' ');
    if (!content) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Précise un message.\n**Usage:** `+say <message>`')
    ]});

    await message.delete().catch(() => {});
    await message.channel.send(content);
  }
};
