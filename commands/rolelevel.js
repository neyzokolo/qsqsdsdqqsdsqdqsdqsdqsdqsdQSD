import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'rolelevel',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.ManageRoles)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Gérer les rôles" requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.roleLevels) cfg.roleLevels = [];

    const sub = (args[0] || '').toLowerCase();

    // +rolelevel (sans args) → liste
    if (!sub) {
      if (!cfg.roleLevels.length) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF9900).setDescription('⚠️ Aucun rôle level configuré.\n**Usage:** `+rolelevel add @rôle <niveau>`')
      ]});

      const sorted = [...cfg.roleLevels].sort((a, b) => a.level - b.level);
      const lines = sorted.map((r, i) =>
        `\`${i + 1}\` Niveau **${r.level}** → <@&${r.roleId}>${r.cumul === false ? '' : ''}`
      ).join('\n');

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('🎭 Rôles Level')
          .setDescription(lines)
          .addFields({ name: 'Cumul', value: cfg.roleLevelCumul ? '✅ Activé' : '❌ Désactivé', inline: true })
          .setFooter({ text: `${cfg.roleLevels.length} rôle(s)` })
      ]});
    }

    // +rolelevel add @role <niveau>
    if (sub === 'add') {
      const role = message.mentions.roles.first();
      const level = parseInt(args[2] || args[1]);
      if (!role || !level || level < 1) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+rolelevel add @rôle <niveau>`')
      ]});

      const existing = cfg.roleLevels.find(r => r.roleId === role.id);
      if (existing) {
        existing.level = level;
      } else {
        cfg.roleLevels.push({ roleId: role.id, level });
      }
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription(`✅ ${role} sera attribué au niveau **${level}**.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +rolelevel del <numéro/role>
    if (sub === 'del') {
      const role = message.mentions.roles.first();
      const num = parseInt(args[1]);

      if (role) {
        cfg.roleLevels = cfg.roleLevels.filter(r => r.roleId !== role.id);
      } else if (num) {
        const sorted = [...cfg.roleLevels].sort((a, b) => a.level - b.level);
        const entry = sorted[num - 1];
        if (!entry) return message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Numéro invalide.')] });
        cfg.roleLevels = cfg.roleLevels.filter(r => r.roleId !== entry.roleId);
      } else {
        return message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+rolelevel del @rôle` ou `+rolelevel del <numéro>`')] });
      }

      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287).setDescription('✅ Rôle level supprimé.').setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +rolelevel cumul on/off
    if (sub === 'cumul') {
      const val = (args[1] || '').toLowerCase();
      if (!['on', 'off'].includes(val)) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+rolelevel cumul on/off`')
      ]});
      cfg.roleLevelCumul = val === 'on';
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription(`✅ Cumul des rôles level **${val === 'on' ? 'activé' : 'désactivé'}**.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription('❌ Usage:\n`+rolelevel` — liste\n`+rolelevel add @rôle <niveau>`\n`+rolelevel del @rôle/<numéro>`\n`+rolelevel cumul on/off`')
    ]});
  }
};
