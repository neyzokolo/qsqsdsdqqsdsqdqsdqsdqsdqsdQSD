import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig } from '../utils/store.js';

export default {
  name: 'blinfo',
  async execute(message, args, client) {
    const cfg = getGuildConfig(message.guild.id);
    const isOwner = message.author.id === message.guild.ownerId;
    const isManager = cfg.managers?.includes(message.author.id);
    if (!isOwner && !isManager && !message.member.permissions.has(PermissionFlagsBits.BanMembers)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission insuffisante.')
      ]});
    }

    const id = message.mentions.users.first()?.id || args[0];
    if (!id) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Fournis un ID ou mentionne un membre.\n**Usage:** `+blinfo <ID>`')
    ]});

    if (!cfg.blacklist) cfg.blacklist = [];

    const isBlacklisted = cfg.blacklist.includes(id);
    const user = await client.users.fetch(id).catch(() => null);

    // Vérifie si banni sur le serveur
    const ban = await message.guild.bans.fetch(id).catch(() => null);

    const embed = new EmbedBuilder()
      .setColor(isBlacklisted ? 0xFF0000 : 0x57F287)
      .setTitle(`🔍 Blinfo — ${user?.tag || id}`)
      .setThumbnail(user?.displayAvatarURL({ size: 256 }) || null)
      .addFields(
        { name: '👤 Utilisateur', value: user ? `${user.tag} (<@${id}>)` : `ID: \`${id}\``, inline: false },
        { name: '🆔 ID', value: `\`${id}\``, inline: true },
        { name: '🚫 Blacklisté', value: isBlacklisted ? '✅ Oui' : '❌ Non', inline: true },
        { name: '🔨 Banni du serveur', value: ban ? `✅ Oui — *${ban.reason || 'Aucune raison'}*` : '❌ Non', inline: false },
        { name: '📅 Compte créé', value: user ? `<t:${Math.floor(user.createdTimestamp / 1000)}:F>` : 'Inconnu', inline: true },
      )
      .setFooter({ text: `Demandé par ${message.author.tag}` })
      .setTimestamp();

    return message.channel.send({ embeds: [embed] });
  }
};
