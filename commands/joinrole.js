import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'joinrole',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.ManageRoles)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Gérer les rôles" requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.joinRoles) cfg.joinRoles = [];

    const sub = (args[0] || '').toLowerCase();

    // +joinrole (sans args) → liste
    if (!sub) {
      if (!cfg.joinRoles.length) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF9900).setDescription('⚠️ Aucun joinrole configuré.\n**Usage:** `+joinrole add @rôle`')
      ]});
      const lines = cfg.joinRoles.map((id, i) => `\`${i + 1}\` <@&${id}>`).join('\n');
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('🎭 Joinroles')
          .setDescription(lines)
          .setFooter({ text: `${cfg.joinRoles.length} rôle(s)` })
      ]});
    }

    if (!['add', 'remove'].includes(sub)) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+joinrole add/remove @rôle`')
    ]});

    const role = message.mentions.roles.first() || message.guild.roles.cache.get(args[1]);
    if (!role) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Mentionne un rôle ou fournis son ID.')
    ]});

    const botMember = message.guild.members.me || await message.guild.members.fetchMe().catch(() => null);
    if (botMember && role.position >= botMember.roles.highest.position) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Ce rôle est supérieur ou égal au rôle du bot.')
    ]});

    if (sub === 'add') {
      if (cfg.joinRoles.includes(role.id)) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF9900).setDescription(`⚠️ ${role} est déjà un joinrole.`)
      ]});
      cfg.joinRoles.push(role.id);
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription(`✅ ${role} ajouté aux joinroles. Il sera attribué à chaque nouveau membre.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (sub === 'remove') {
      if (!cfg.joinRoles.includes(role.id)) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF9900).setDescription(`⚠️ ${role} n'est pas un joinrole.`)
      ]});
      cfg.joinRoles = cfg.joinRoles.filter(id => id !== role.id);
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF4444)
          .setDescription(`✅ ${role} retiré des joinroles.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }
  }
};
