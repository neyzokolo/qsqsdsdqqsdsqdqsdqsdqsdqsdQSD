import { EmbedBuilder } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'public',
  async execute(message, args) {
    if (!message.member.permissions.has('Administrator')) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission administrateur requise.')
    ]});

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.publicChannels) cfg.publicChannels = [];

    const sub = (args[0] || '').toLowerCase();
    const channel = message.mentions.channels.first();

    // +public list
    if (sub === 'list') {
      if (!cfg.publicChannels.length) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF).setDescription('✅ Aucun salon/catégorie en liste publique.')
      ]});

      const list = cfg.publicChannels.map(id => `• <#${id}>`).join('\n');
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle(`📋 Salons publics (${cfg.publicChannels.length})`)
          .setDescription(list)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +public allow <#salon>
    if (sub === 'allow') {
      if (!channel) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+public allow #salon`')
      ]});

      if (cfg.publicChannels.includes(channel.id)) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFFA500).setDescription(`⚠️ ${channel} est déjà en liste publique.`)
      ]});

      cfg.publicChannels.push(channel.id);
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setDescription(`✅ ${channel} ajouté aux salons publics.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +public deny <#salon>
    if (sub === 'deny') {
      if (!channel) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+public deny #salon`')
      ]});

      if (!cfg.publicChannels.includes(channel.id)) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFFA500).setDescription(`⚠️ ${channel} n'est pas en liste publique.`)
      ]});

      cfg.publicChannels = cfg.publicChannels.filter(id => id !== channel.id);
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setDescription(`✅ ${channel} retiré des salons publics.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription('❌ Usage: `+public allow #salon` | `+public deny #salon` | `+public list`')
    ]});
  }
};

