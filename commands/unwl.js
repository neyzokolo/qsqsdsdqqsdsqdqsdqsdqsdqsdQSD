import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'unwl',
  async execute(message, args, client) {
    const cfg = getGuildConfig(message.guild.id);
    const isOwner = message.author.id === message.guild.ownerId;
    const isManager = cfg.managers?.includes(message.author.id);
    if (!isOwner && !isManager) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Réservé au propriétaire et aux managers.')
      ]});
    }

    // Rôle mentionné
    const role = message.mentions.roles.first();
    if (role) {
      if (!cfg.wl.includes(role.id)) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF9900).setDescription(`⚠️ Le rôle ${role} n'est pas dans la whitelist.`)
      ]});
      cfg.wl = cfg.wl.filter(id => id !== role.id);
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF4444)
          .setTitle('🗑️ Whitelist retirée')
          .setDescription(`Le rôle ${role} a été retiré de la whitelist.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // Membre mentionné ou ID
    const user = message.mentions.users.first()
      || (args[0] ? await client.users.fetch(args[0]).catch(() => null) : null);

    if (!user) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription('❌ Mentionne un membre/rôle ou fournis un ID.\n**Usage:** `+unwl @membre` / `+unwl @rôle` / `+unwl <ID>`')
    ]});

    if (!cfg.wl.includes(user.id)) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF9900).setDescription(`⚠️ ${user.tag} n'est pas dans la whitelist.`)
    ]});

    cfg.wl = cfg.wl.filter(id => id !== user.id);
    saveGuildConfig(message.guild.id, cfg);

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF4444)
        .setTitle('🗑️ Whitelist retirée')
        .setDescription(`**${user.tag}** a été retiré de la whitelist.`)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
