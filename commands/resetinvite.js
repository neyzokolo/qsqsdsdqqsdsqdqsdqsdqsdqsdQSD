import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'resetinvite',
  async execute(message, args, client) {
    if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Gérer le serveur" requise.')
      ]});
    }

    const input = args[0]?.toLowerCase();
    if (!input) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+resetinvite @membre` ou `+resetinvite all`')
    ]});

    const cfg = getGuildConfig(message.guild.id);
    if (!global.inviteTracker) global.inviteTracker = {};
    if (!global.inviteTracker[message.guild.id]) global.inviteTracker[message.guild.id] = {};

    // +resetinvite all
    if (input === 'all') {
      global.inviteTracker[message.guild.id] = {};
      cfg.inviteBonus = {};
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setTitle('✅ Invitations réinitialisées')
          .setDescription('Toutes les invitations du serveur ont été remises à zéro.')
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +resetinvite @membre ou ID
    const user = message.mentions.users.first()
      || (args[0] ? await client.users.fetch(args[0]).catch(() => null) : null);

    if (!user) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Membre introuvable.')
    ]});

    delete global.inviteTracker[message.guild.id][user.id];
    if (cfg.inviteBonus?.[user.id]) {
      delete cfg.inviteBonus[user.id];
      saveGuildConfig(message.guild.id, cfg);
    }

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x57F287)
        .setTitle('✅ Invitations réinitialisées')
        .setDescription(`Les invitations de **${user.tag}** ont été remises à zéro.`)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
