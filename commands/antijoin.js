import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'antijoin',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Administrateur" requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.antijoin) cfg.antijoin = { enabled: false, max: 5, duration: 10, action: 'kick' };

    const mode = (args[0] || '').toLowerCase();

    if (!mode) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('⚙️ Antijoin')
          .addFields(
            { name: 'Statut',      value: cfg.antijoin.enabled ? '🟢 Activé' : '🔴 Désactivé', inline: true },
            { name: 'Max joins',   value: `${cfg.antijoin.max}`, inline: true },
            { name: 'Durée',       value: `${cfg.antijoin.duration}s`, inline: true },
            { name: 'Action',      value: cfg.antijoin.action, inline: true }
          )
          .setDescription('**Usage:** `+antijoin on` / `+antijoin off` / `+antijoin max <nombre>`')
          .setFooter({ text: '© SupremeBots' })
      ]});
    }

    if (mode === 'on') {
      cfg.antijoin.enabled = true;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription(`✅ Antijoin **activé** — max **${cfg.antijoin.max}** joins en **${cfg.antijoin.duration}s**.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (mode === 'off') {
      cfg.antijoin.enabled = false;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription('🔴 Antijoin **désactivé**.')
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (mode === 'max') {
      const val = parseInt(args[1]);
      if (!val || val < 1) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Précise un nombre valide.\n**Usage:** `+antijoin max <nombre>`')
      ]});
      cfg.antijoin.max = val;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription(`✅ Maximum de joins fixé à **${val}**.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription('❌ Usage: `+antijoin on/off` ou `+antijoin max <nombre>`')
    ]});
  }
};
