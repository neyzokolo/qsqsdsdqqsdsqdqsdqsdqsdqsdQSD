import { EmbedBuilder } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'antispam',
  async execute(message, args) {
    if (!message.member.permissions.has('Administrator')) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission administrateur requise.')
    ]});

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.antispam) cfg.antispam = { enabled: false, max: 5, interval: 5000, sanctionEnabled: false };

    const sub = (args[0] || '').toLowerCase();

    // +antispam on/off
    if (sub === 'on' || sub === 'off') {
      cfg.antispam.enabled = sub === 'on';
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setDescription(`✅ Antispam: \`${sub}\``)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +antispam max <nombre>
    if (sub === 'max') {
      const val = parseInt(args[1]);
      if (isNaN(val) || val < 1) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+antispam max <nombre>`')
      ]});
      cfg.antispam.max = val;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setDescription(`✅ Maximum de messages autorisés: \`${val}\` en 5 secondes`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +antispam gestion
    if (sub === 'gestion') {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('⚙️ Gestion Antispam')
          .addFields(
            { name: 'Statut', value: cfg.antispam.enabled ? '🟢 Activé' : '🔴 Désactivé', inline: true },
            { name: 'Max messages', value: `${cfg.antispam.max}`, inline: true },
            { name: 'Intervalle', value: `${cfg.antispam.interval / 1000}s`, inline: true },
            { name: 'Sanction', value: cfg.antispam.sanctionEnabled ? '🟢 Activée' : '🔴 Désactivée', inline: true },
            { name: 'Commandes', value: '`+antispam on/off`\n`+antispam max <nombre>`\n`+antispam gestion`', inline: false }
          )
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // Affiche le statut
    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle('🚫 Antispam')
        .addFields(
          { name: 'Statut', value: cfg.antispam.enabled ? '🟢 Activé' : '🔴 Désactivé', inline: true },
          { name: 'Max messages', value: `${cfg.antispam.max}`, inline: true },
          { name: 'Intervalle', value: `${cfg.antispam.interval / 1000}s`, inline: true }
        )
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};


