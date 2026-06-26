import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'rrcreate',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.ManageRoles)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Gérer les rôles" requise.')
      ]});
    }

    const role = message.mentions.roles.first() || message.guild.roles.cache.get(args[0]);
    if (!role) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Mentionne un rôle ou fournis son ID.\n**Usage:** `+rrcreate @rôle <nombre>`')
    ]});

    const invites = parseInt(args[message.mentions.roles.size > 0 ? 1 : 1]);
    if (!invites || invites < 1) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Précise un nombre d\'invitations valide.\n**Usage:** `+rrcreate @rôle <nombre>`')
    ]});

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.rewardRoles) cfg.rewardRoles = [];

    if (cfg.rewardRoles.find(r => r.roleId === role.id)) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF9900).setDescription(`⚠️ ${role} est déjà un reward role.`)
    ]});

    cfg.rewardRoles.push({ roleId: role.id, invites });
    cfg.rewardRoles.sort((a, b) => a.invites - b.invites);
    saveGuildConfig(message.guild.id, cfg);

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x57F287)
        .setTitle('✅ Reward role créé')
        .addFields(
          { name: '🎭 Rôle',        value: `${role}`, inline: true },
          { name: '📨 Invitations', value: `**${invites}** requise(s)`, inline: true }
        )
        .setDescription(`Les membres ayant **${invites}** invitation(s) recevront automatiquement ${role}.`)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
