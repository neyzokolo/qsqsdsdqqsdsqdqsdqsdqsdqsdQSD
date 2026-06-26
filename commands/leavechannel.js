import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'leavechannel',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Gérer le serveur" requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.leavechannel) cfg.leavechannel = { channelId: null };

    const sub = (args[0] || '').toLowerCase();

    if (sub === 'del') {
      cfg.leavechannel.channelId = null;
      if (cfg.leaveEmbed) cfg.leaveEmbed.channelId = null;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription('🔴 Leave channel **supprimé**.')
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    const channel = message.mentions.channels.first() || message.channel;
    cfg.leavechannel.channelId = channel.id;
    if (cfg.leaveEmbed) cfg.leaveEmbed.channelId = channel.id;
    saveGuildConfig(message.guild.id, cfg);

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x57F287)
        .setTitle('✅ Leave channel configuré')
        .setDescription(`Les messages de départ seront envoyés dans ${channel}.`)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
