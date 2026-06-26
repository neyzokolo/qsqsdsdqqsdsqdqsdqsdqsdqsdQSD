import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'joinchannel',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Gérer le serveur" requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.joinchannel) cfg.joinchannel = { channelId: null };

    const sub = (args[0] || '').toLowerCase();

    // +joinchannel del → désactive
    if (sub === 'del') {
      cfg.joinchannel.channelId = null;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription('🔴 Joinchannel **désactivé**.')
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +joinchannel #salon ou salon actuel
    const channel = message.mentions.channels.first() || message.channel;
    cfg.joinchannel.channelId = channel.id;
    saveGuildConfig(message.guild.id, cfg);

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x57F287)
        .setTitle('✅ Joinchannel configuré')
        .setDescription(`Les nouveaux membres seront pingés dans ${channel} à leur arrivée.`)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
