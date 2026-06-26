import { PermissionFlagsBits, EmbedBuilder } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

const PERM_LABELS = {
  1: 'Owner seulement',
  2: 'Owner + Managers',
  3: 'Owner + Managers + WL',
  4: 'Admins Discord',
  5: 'Manage Messages',
};

// +perm                          → liste les rôles par niveau
// +perm <1-5> set @role          → associe un rôle à un niveau
// +perm <1-5> remove             → retire le rôle d'un niveau
export default {
  name: 'perm',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission administrateur requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.permRoles) cfg.permRoles = {};

    // +perm → liste
    if (!args[0]) {
      const lines = Object.entries(PERM_LABELS).map(([num, label]) => {
        const roleId = cfg.permRoles[num];
        const roleStr = roleId ? `<@&${roleId}>` : '*Non défini*';
        return `\`${num}\` — ${label} : ${roleStr}`;
      }).join('\n');

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('⚙️ Permissions — Rôles associés')
          .setDescription(lines)
          .setFooter({ text: 'Utilise +perm <1-5> set @role pour associer un rôle' })
          .setTimestamp()
      ]});
    }

    const num = args[0];
    if (!PERM_LABELS[num]) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription('❌ Numéro de permission invalide. Utilise `1`, `2`, `3`, `4` ou `5`.')
      ]});
    }

    const action = args[1]?.toLowerCase();

    // +perm <num> remove
    if (action === 'remove') {
      delete cfg.permRoles[num];
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setDescription(`✅ Rôle retiré du niveau **${num}** (${PERM_LABELS[num]}).`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +perm <num> set @role
    if (action === 'set') {
      const role = message.mentions.roles.first();
      if (!role) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF0000)
            .setDescription('❌ Mentionne un rôle. Ex: `+perm 4 set @Modérateur`')
        ]});
      }
      cfg.permRoles[num] = role.id;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('⚙️ Permission mise à jour')
          .setDescription(`Le rôle ${role} est maintenant associé au niveau **${num}** (${PERM_LABELS[num]}).`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription('❌ Usage :\n`+perm` — lister\n`+perm <1-5> set @role` — associer\n`+perm <1-5> remove` — retirer')
    ]});
  }
};
