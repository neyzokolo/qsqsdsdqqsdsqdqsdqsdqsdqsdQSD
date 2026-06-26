import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';
import { sendLog } from '../utils/logger.js';

export default {
  name: 'unbl',
  async execute(message, args, client) {
    const cfg = getGuildConfig(message.guild.id);
    const isOwner = message.author.id === message.guild.ownerId;
    const isManager = cfg.managers?.includes(message.author.id);
    if (!isOwner && !isManager && !message.member.permissions.has(PermissionFlagsBits.BanMembers)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission insuffisante.')
      ]});
    }

    // Accepte mention OU ID direct
    const user = message.mentions.users.first() || (args[0] ? await client.users.fetch(args[0]).catch(() => null) : null);
    if (!user) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Mentionne un utilisateur ou fournis son ID.\n**Usage:** `+unbl @user` ou `+unbl 123456789`')
    ]});

    if (!cfg.blacklist?.includes(user.id)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF9900).setDescription(`⚠️ ${user.tag} n'est pas dans la blacklist.`)
      ]});
    }

    // Retire de la blacklist
    cfg.blacklist = cfg.blacklist.filter(id => id !== user.id);
    saveGuildConfig(message.guild.id, cfg);

    // Log unblacklist
    if (!global.blLogs) global.blLogs = {};
    if (!global.blLogs[message.guild.id]) global.blLogs[message.guild.id] = [];
    global.blLogs[message.guild.id].push({
      action: 'BL_REMOVE',
      targetId: user.id,
      targetTag: user.tag,
      authorId: message.author.id,
      authorTag: message.author.tag,
      createdAt: Date.now()
    });

    // Unban si banni
    await message.guild.bans.remove(user.id, `Unblacklist par ${message.author.tag}`).catch(() => {});

    await sendLog(
      message.guild, 'moderation',
      '✅ Unblacklist',
      `**Utilisateur:** ${user.tag} (<@${user.id}>)\n**Par:** ${message.author.tag}`
    );

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x57F287)
        .setTitle('✅ Unblacklist')
        .setDescription(`**${user.tag}** a été retiré de la blacklist et débanni.`)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
