import { EmbedBuilder } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'antilink',
  async execute(message, args) {
    if (!message.member.permissions.has('Administrator')) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission administrateur requise.')
    ]});

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.antilink) cfg.antilink = { enabled: false, max: 3, ignoredChannels: [], sanctionEnabled: false, type: 'all' };

    const sub = (args[0] || '').toLowerCase();
    const sub2 = (args[1] || '').toLowerCase();

    // +antilink ignore <on/off>
    if (sub === 'ignore') {
      const channel = message.mentions.channels.first();
      if (!channel) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+antilink ignore #salon`')
      ]});

      const idx = cfg.antilink.ignoredChannels.indexOf(channel.id);
      if (idx === -1) {
        cfg.antilink.ignoredChannels.push(channel.id);
        saveGuildConfig(message.guild.id, cfg);
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0x2B5CFF)
            .setDescription(`✅ ${channel} ignoré pour l'antilink.`)
            .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
        ]});
      } else {
        cfg.antilink.ignoredChannels.splice(idx, 1);
        saveGuildConfig(message.guild.id, cfg);
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0x2B5CFF)
            .setDescription(`✅ ${channel} retiré des exceptions antilink.`)
            .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
        ]});
      }
    }

    // +antilink sanction on/off
    if (sub === 'sanction') {
      if (!['on', 'off'].includes(sub2)) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+antilink sanction on/off`')
      ]});
      cfg.antilink.sanctionEnabled = sub2 === 'on';
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setDescription(`✅ Sanction antilink: \`${sub2}\``)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +antilink type <invites/all>
    if (sub === 'type') {
      if (!['invites', 'all'].includes(sub2)) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+antilink type <invites/all>`')
      ]});
      cfg.antilink.type = sub2;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setDescription(`✅ Type antilink: \`${sub2}\``)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +antilink on/off/max
    if (sub === 'on' || sub === 'off') {
      cfg.antilink.enabled = sub === 'on';
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setDescription(`✅ Antilink: \`${sub}\``)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (sub === 'max') {
      const val = parseInt(args[1]);
      if (isNaN(val) || val < 1) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+antilink max <nombre>`')
      ]});
      cfg.antilink.max = val;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setDescription(`✅ Maximum de liens autorisés: \`${val}\``)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // Affiche le statut actuel
    const ignored = cfg.antilink.ignoredChannels.map(id => `<#${id}>`).join(', ') || 'Aucun';
    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle('🔗 Antilink')
        .addFields(
          { name: 'Statut', value: cfg.antilink.enabled ? '🟢 Activé' : '🔴 Désactivé', inline: true },
          { name: 'Type', value: cfg.antilink.type || 'all', inline: true },
          { name: 'Max liens', value: `${cfg.antilink.max}`, inline: true },
          { name: 'Sanction', value: cfg.antilink.sanctionEnabled ? '🟢 Activée' : '🔴 Désactivée', inline: true },
          { name: 'Salons ignorés', value: ignored, inline: false }
        )
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};


