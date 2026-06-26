import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'rrdelete',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.ManageRoles)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Gérer les rôles" requise.')
      ]});
    }

    const role = message.mentions.roles.first() || message.guild.roles.cache.get(args[0]);
    if (!role) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Mentionne un rôle ou fournis son ID.\n**Usage:** `+rrdelete @rôle`')
    ]});

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.rewardRoles?.find(r => r.roleId === role.id)) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF9900).setDescription(`⚠️ ${role} n'est pas un reward role.`)
    ]});

    cfg.rewardRoles = cfg.rewardRoles.filter(r => r.roleId !== role.id);
    saveGuildConfig(message.guild.id, cfg);

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x57F287)
        .setTitle('✅ Reward role supprimé')
        .setDescription(`${role} a été retiré des reward roles.`)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
