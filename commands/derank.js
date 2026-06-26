import { EmbedBuilder } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'derank',
  async execute(message, args) {
    if (!message.member.permissions.has('Administrator')) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission administrateur requise.')
    ]});

    const sub = (args[0] || '').toLowerCase();

    // +derank ignore <@role> ou +derank ignore del
    if (sub === 'ignore') {
      const cfg = getGuildConfig(message.guild.id);
      if (!Array.isArray(cfg.derankIgnoredRoles)) cfg.derankIgnoredRoles = [];

      // +derank ignore del → supprime tous les rôles ignorés
      if (args[1] === 'del') {
        cfg.derankIgnoredRoles = [];
        saveGuildConfig(message.guild.id, cfg);
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0x2B5CFF)
            .setDescription('✅ Liste des rôles ignorés pour le derank vidée.')
            .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
        ]});
      }

      const role = message.mentions.roles.first();
      if (!role) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription('❌ Usage: `+derank ignore @role` ou `+derank ignore del`')
      ]});

      if (cfg.derankIgnoredRoles.includes(role.id)) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFFA500)
            .setDescription(`⚠️ ${role} est déjà ignoré pour le derank.`)
        ]});
      }

      cfg.derankIgnoredRoles.push(role.id);
      saveGuildConfig(message.guild.id, cfg);

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('✅ Rôle ignoré ajouté')
          .setDescription(`${role} sera ignoré lors du derank.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +derank <@membre> [raison]
    const member = message.mentions.members.first();
    if (!member) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription('❌ Usage: `+derank @membre [raison]` ou `+derank ignore @role`')
    ]});

    const reason = args.slice(1).join(' ') || 'Aucune raison';
    const cfg = getGuildConfig(message.guild.id);
    if (!Array.isArray(cfg.derankIgnoredRoles)) cfg.derankIgnoredRoles = [];

    // Retire tous les rôles sauf ceux ignorés et les rôles gérés par l'intégration
    const rolesToRemove = member.roles.cache.filter(r =>
      r.id !== message.guild.id && // exclut @everyone
      !cfg.derankIgnoredRoles.includes(r.id) &&
      r.editable
    );

    await member.roles.remove(rolesToRemove, reason);

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle('📉 Membre derank')
        .addFields(
          { name: 'Membre', value: `${member}`, inline: true },
          { name: 'Rôles retirés', value: `${rolesToRemove.size}`, inline: true },
          { name: 'Raison', value: reason, inline: false }
        )
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};


