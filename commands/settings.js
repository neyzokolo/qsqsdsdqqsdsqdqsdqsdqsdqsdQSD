import { EmbedBuilder } from 'discord.js';
import { getGuildConfig } from '../utils/store.js';

export default {
  name: 'settings',
  async execute(message) {
    if (!message.member.permissions.has('Administrator')) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission administrateur requise.')
    ]});

    const cfg = getGuildConfig(message.guild.id);

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle(`⚙️ Paramètres de ${message.guild.name}`)
        .addFields(
          {
            name: '📜 Logs',
            value: [
              `Mod: ${cfg.logs.mod ? `<#${cfg.logs.mod}>` : '❌'}`,
              `Messages: ${cfg.logs.msg ? `<#${cfg.logs.msg}>` : '❌'}`,
              `Vocal: ${cfg.logs.voice ? `<#${cfg.logs.voice}>` : '❌'}`,
              `Arrivée/Départ: ${cfg.logs.joinleave ? `<#${cfg.logs.joinleave}>` : '❌'}`,
              `Raid: ${cfg.logs.raid ? `<#${cfg.logs.raid}>` : '❌'}`
            ].join('\n'),
            inline: true
          },
          {
            name: '🛡️ Modération',
            value: [
              `Autorole: ${cfg.autoroleId ? `<@&${cfg.autoroleId}>` : '❌'}`,
              `Anti-raid: ${cfg.antiraid?.enabled ? '🟢 Activé' : '🔴 Désactivé'}`,
              `Antilink: ${cfg.antilink?.enabled ? '🟢 Activé' : '🔴 Désactivé'}`,
              `Antispam: ${cfg.antispam?.enabled ? '🟢 Activé' : '🔴 Désactivé'}`,
              `Antirank: ${cfg.antirank?.enabled ? '🟢 Activé' : '🔴 Désactivé'}`
            ].join('\n'),
            inline: true
          },
          {
            name: '🎫 Tickets',
            value: [
              `Catégorie: ${cfg.ticket?.categoryId ? `<#${cfg.ticket.categoryId}>` : '❌'}`,
              `Staff: ${cfg.ticket?.staffRoleId ? `<@&${cfg.ticket.staffRoleId}>` : '❌'}`,
              `Options: ${cfg.ticket?.options?.length || 0}`
            ].join('\n'),
            inline: true
          },
          {
            name: '👥 Whitelist',
            value: [
              `Managers: ${cfg.managers?.length || 0}`,
              `WL: ${cfg.wl?.length || 0}`
            ].join('\n'),
            inline: true
          },
          {
            name: '📩 Modmail',
            value: cfg.modmail?.enabled && cfg.modmail?.channelId
              ? `🟢 <#${cfg.modmail.channelId}>`
              : '🔴 Désactivé',
            inline: true
          },
          {
            name: '🎮 FiveM',
            value: cfg.fivem?.ip
              ? `🟢 \`${cfg.fivem.ip}:${cfg.fivem.port}\``
              : '🔴 Non configuré',
            inline: true
          }
        )
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};

