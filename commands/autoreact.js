import { PermissionFlagsBits, EmbedBuilder } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

// +autoreact add <#salon> <emoji>   → ajoute un autoreact sur un salon
// +autoreact remove <#salon/numéro> → retire un autoreact
// +autoreact                        → liste les autoreacts

export default {
  name: 'autoreact',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission administrateur requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.autoreacts) cfg.autoreacts = [];

    const sub = args[0]?.toLowerCase();

    // +autoreact → liste
    if (!sub || sub === 'list') {
      if (!cfg.autoreacts.length) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF9900).setDescription('⚠️ Aucun autoreact configuré.')
        ]});
      }
      const lines = cfg.autoreacts.map((r, i) =>
        `\`${i + 1}\` — <#${r.channelId}> → ${r.emoji}`
      ).join('\n');
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('💬 Autoreacts configurés')
          .setDescription(lines)
          .setTimestamp()
      ]});
    }

    // +autoreact add <#salon> <emoji>
    if (sub === 'add') {
      const channel = message.mentions.channels.first();
      const emoji = args[2] || args[1];

      if (!channel || !emoji) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF0000)
            .setDescription('❌ Usage : `+autoreact add #salon <emoji>`')
        ]});
      }

      // Vérifie si déjà configuré sur ce salon avec cet emoji
      if (cfg.autoreacts.find(r => r.channelId === channel.id && r.emoji === emoji)) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF9900)
            .setDescription(`⚠️ Cet autoreact existe déjà sur <#${channel.id}>.`)
        ]});
      }

      cfg.autoreacts.push({ channelId: channel.id, emoji });
      saveGuildConfig(message.guild.id, cfg);

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('✅ Autoreact ajouté')
          .setDescription(`Le bot réagira avec ${emoji} sur chaque message dans <#${channel.id}>.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +autoreact remove <#salon ou numéro>
    if (sub === 'remove') {
      const numArg = parseInt(args[1]);
      const channel = message.mentions.channels.first();

      if (!isNaN(numArg)) {
        // Suppression par numéro
        const idx = numArg - 1;
        if (idx < 0 || idx >= cfg.autoreacts.length) {
          return message.channel.send({ embeds: [
            new EmbedBuilder().setColor(0xFF0000)
              .setDescription(`❌ Numéro invalide. Utilise \`+autoreact\` pour voir la liste.`)
          ]});
        }
        const removed = cfg.autoreacts.splice(idx, 1)[0];
        saveGuildConfig(message.guild.id, cfg);
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0x2B5CFF)
            .setDescription(`✅ Autoreact ${removed.emoji} retiré de <#${removed.channelId}>.`)
            .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
        ]});
      }

      if (channel) {
        // Suppression par salon (retire tous les autoreacts du salon)
        const before = cfg.autoreacts.length;
        cfg.autoreacts = cfg.autoreacts.filter(r => r.channelId !== channel.id);
        if (cfg.autoreacts.length === before) {
          return message.channel.send({ embeds: [
            new EmbedBuilder().setColor(0xFF9900)
              .setDescription(`⚠️ Aucun autoreact trouvé sur <#${channel.id}>.`)
          ]});
        }
        saveGuildConfig(message.guild.id, cfg);
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0x2B5CFF)
            .setDescription(`✅ Tous les autoreacts retirés de <#${channel.id}>.`)
            .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
        ]});
      }

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription('❌ Usage : `+autoreact remove <#salon>` ou `+autoreact remove <numéro>`')
      ]});
    }

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription('❌ Usage :\n`+autoreact add #salon <emoji>`\n`+autoreact remove <#salon/numéro>`\n`+autoreact` — lister')
    ]});
  }
};
