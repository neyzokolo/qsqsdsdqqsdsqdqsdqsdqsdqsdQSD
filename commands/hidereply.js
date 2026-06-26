import { PermissionFlagsBits, EmbedBuilder } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'hidereply',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission administrateur requise.')
      ]});
    }

    const toggle = args[0]?.toLowerCase();
    if (!['on', 'off'].includes(toggle)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription('❌ Usage : `+hidereply on` ou `+hidereply off`')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    cfg.hideReply = toggle === 'on';
    saveGuildConfig(message.guild.id, cfg);

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle('👁️ Hide Reply')
        .setDescription(toggle === 'on'
          ? '✅ Les messages "permission refusée" sont maintenant **silencieux** (éphémères).'
          : '✅ Les messages "permission refusée" sont maintenant **visibles** par tous.')
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
