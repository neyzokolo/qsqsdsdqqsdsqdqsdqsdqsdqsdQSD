import { PermissionFlagsBits, EmbedBuilder } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

// +modmail                        → affiche la config
// +modmail #salon                 → définit le salon de réception
// +modmail staff @role            → définit le rôle staff
// +modmail off                    → désactive
export default {
  name: 'modmail',
  async execute(message, args) {
    if (!message.guild) return;
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission administrateur requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.modmail) cfg.modmail = { enabled: false, channelId: null, staffRoleId: null, openThreads: {} };

    const sub = args[0]?.toLowerCase();

    // +modmail off
    if (sub === 'off') {
      cfg.modmail.enabled = false;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setTitle('📩 Modmail désactivé')
          .setDescription('Le système modmail a été désactivé.')
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +modmail staff @role
    if (sub === 'staff') {
      const role = message.mentions.roles.first();
      if (!role) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Mentionne un rôle. Ex: `+modmail staff @Staff`')
        ]});
      }
      cfg.modmail.staffRoleId = role.id;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setDescription(`✅ Rôle staff modmail défini : ${role}`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +modmail #salon
    const channel = message.mentions.channels.first();
    if (channel) {
      cfg.modmail.enabled = true;
      cfg.modmail.channelId = channel.id;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('📩 Modmail activé')
          .setDescription(`Les modmails seront reçus dans ${channel}.\nLes utilisateurs peuvent envoyer un DM au bot pour contacter le staff.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +modmail → affiche la config
    const status = cfg.modmail.enabled && cfg.modmail.channelId
      ? `🟢 Activé dans <#${cfg.modmail.channelId}>`
      : '🔴 Désactivé';
    const staff = cfg.modmail.staffRoleId ? `<@&${cfg.modmail.staffRoleId}>` : 'Non défini';
    const threads = Object.keys(cfg.modmail.openThreads || {}).length;

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle('📩 Configuration Modmail')
        .addFields(
          { name: 'Statut', value: status, inline: true },
          { name: 'Rôle staff', value: staff, inline: true },
          { name: 'Fils ouverts', value: `${threads}`, inline: true },
          { name: 'Commandes', value:
            '`+modmail #salon` — définir le salon\n' +
            '`+modmail staff @role` — définir le rôle staff\n' +
            '`+modmail off` — désactiver',
            inline: false }
        ).setTimestamp()
    ]});
  }
};
