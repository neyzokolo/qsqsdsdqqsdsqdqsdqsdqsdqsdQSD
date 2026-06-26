import { EmbedBuilder } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'wl',
  async execute(message, args, client) {
    const cfg = getGuildConfig(message.guild.id);
    const isOwner = message.author.id === message.guild.ownerId;
    const isManager = cfg.managers?.includes(message.author.id);
    if (!isOwner && !isManager) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Réservé au propriétaire et aux managers.')
      ]});
    }

    const input = args[0]?.toLowerCase();

    // +wl (sans args) → affiche la liste
    if (!input) {
      if (!cfg.wl?.length) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF9900).setDescription('⚠️ La whitelist est vide.')
      ]});

      const entries = await Promise.all(cfg.wl.map(async id => {
        // Essaie membre d'abord, puis rôle
        const member = message.guild.members.cache.get(id);
        if (member) return `👤 ${member.user.tag} (<@${id}>)`;
        const role = message.guild.roles.cache.get(id);
        if (role) return `🎭 ${role.name} (<@&${id}>)`;
        const user = await client.users.fetch(id).catch(() => null);
        return user ? `👤 ${user.tag} (<@${id}>)` : `❓ ID inconnu: \`${id}\``;
      }));

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('📋 Whitelist')
          .setDescription(entries.join('\n'))
          .setFooter({ text: `${cfg.wl.length} entrée(s)` }).setTimestamp()
      ]});
    }

    // +wl clear → vide la whitelist
    if (input === 'clear') {
      cfg.wl = [];
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF4444)
          .setTitle('🗑️ Whitelist vidée')
          .setDescription('Toutes les entrées ont été supprimées.')
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +wl @rôle
    const role = message.mentions.roles.first();
    if (role) {
      if (cfg.wl.includes(role.id)) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF9900).setDescription(`⚠️ Le rôle ${role} est déjà dans la whitelist.`)
      ]});
      cfg.wl.push(role.id);
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setTitle('✅ Whitelist ajoutée')
          .setDescription(`Le rôle ${role} a été ajouté à la whitelist.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +wl @membre ou ID
    const user = message.mentions.users.first()
      || (args[0] ? await client.users.fetch(args[0]).catch(() => null) : null);

    if (!user) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription('❌ Usage:\n`+wl` — afficher la liste\n`+wl @membre` — ajouter un membre\n`+wl @rôle` — ajouter un rôle\n`+wl <ID>` — ajouter par ID\n`+wl clear` — vider la liste')
    ]});

    if (cfg.wl.includes(user.id)) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF9900).setDescription(`⚠️ ${user.tag} est déjà dans la whitelist.`)
    ]});

    cfg.wl.push(user.id);
    saveGuildConfig(message.guild.id, cfg);

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x57F287)
        .setTitle('✅ Whitelist ajoutée')
        .setDescription(`**${user.tag}** a été ajouté à la whitelist.`)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
