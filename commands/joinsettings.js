import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig } from '../utils/store.js';

export default {
  name: 'joinsettings',
  async execute(message) {
    if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Gérer le serveur" requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);

    const joinChannel = cfg.joinchannel?.channelId ? `<#${cfg.joinchannel.channelId}>` : 'Aucun';
    const leaveChannel = cfg.leavechannel?.channelId ? `<#${cfg.leavechannel.channelId}>` : 'Aucun';
    const joinDM = cfg.joindm?.enabled && cfg.joindm?.message ? `✅ Configuré` : 'Non configuré';
    const joinMsg = cfg.joinmessage?.default ? 'Personnalisé' : 'Par default';
    const joinEmbed = cfg.joinEmbed?.enabled ? '✅' : '❌';
    const leaveEmbed = cfg.leaveEmbed?.enabled ? '✅' : '❌';
    const ghostJoin = cfg.ghostjoin?.channelIds?.length
      ? cfg.ghostjoin.channelIds.map(id => `<#${id}>`).join(', ')
      : 'Aucun';
    const joinRoles = cfg.joinRoles?.length
      ? cfg.joinRoles.map(id => `<@&${id}>`).join(', ')
      : 'Aucun';

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle(`Join settings de ${message.guild.name}`)
        .addFields(
          { name: 'MP de join',       value: joinDM,      inline: true },
          { name: 'Message de join',  value: joinMsg,     inline: true },
          { name: 'Channel de join',  value: joinChannel, inline: true },
          { name: 'Channel de leave', value: leaveChannel,inline: true },
          { name: 'Join embed',       value: joinEmbed,   inline: true },
          { name: 'Leave embed',      value: leaveEmbed,  inline: true },
          { name: 'Rôles membre',     value: joinRoles,   inline: true },
          { name: 'Ghost join',       value: ghostJoin,   inline: true },
        )
        .setFooter({ text: '© SupremeBots' })
    ]});
  }
};
