import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'antiban',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Administrateur" requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.antiban) cfg.antiban = { enabled: false, max: 3, duration: 10 };

    const mode = (args[0] || '').toLowerCase();

    // +antiban (sans args) → affiche statut
    if (!mode) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('⚙️ Antiban')
          .addFields(
            { name: 'Statut',      value: cfg.antiban.enabled ? '🟢 Activé' : '🔴 Désactivé', inline: true },
            { name: 'Max bans',    value: `${cfg.antiban.max}`, inline: true },
            { name: 'Durée (s)',   value: `${cfg.antiban.duration}s`, inline: true }
          )
          .setDescription('**Usage:**\n`+antiban on` / `+antiban off`\n`+antiban max <nombre>/<durée>` — ex: `+antiban max 3/10`')
          .setFooter({ text: '© SupremeBots' })
      ]});
    }

    if (mode === 'on') {
      cfg.antiban.enabled = true;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription(`✅ Antiban **activé** — max **${cfg.antiban.max}** bans en **${cfg.antiban.duration}s**.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (mode === 'off') {
      cfg.antiban.enabled = false;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription('🔴 Antiban **désactivé**.')
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +antiban <nombre>/<durée>  ex: +antiban 3/10
    if (mode.includes('/')) {
      const parts = mode.split('/');
      const max = parseInt(parts[0]);
      const duration = parseInt(parts[1]);

      if (!max || max < 1) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription('❌ Format invalide.\n**Usage:** `+antiban <nombre>/<durée>` — ex: `+antiban 3/10`')
      ]});

      cfg.antiban.max = max;
      if (duration && duration > 0) cfg.antiban.duration = duration;
      saveGuildConfig(message.guild.id, cfg);

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription(`✅ Antiban configuré — max **${cfg.antiban.max}** bans en **${cfg.antiban.duration}s**.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +antiban max <nombre>/<durée>  ex: +antiban max 3/10
    if (mode === 'max') {
      const raw = args[1] || '';
      const parts = raw.split('/');
      const max = parseInt(parts[0]);
      const duration = parseInt(parts[1]);

      if (!max || max < 1) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription('❌ Format invalide.\n**Usage:** `+antiban max <nombre>/<durée>` — ex: `+antiban max 3/10`')
      ]});

      cfg.antiban.max = max;
      if (duration && duration > 0) cfg.antiban.duration = duration;
      saveGuildConfig(message.guild.id, cfg);

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription(`✅ Antiban configuré — max **${cfg.antiban.max}** bans en **${cfg.antiban.duration}s**.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription('❌ Usage: `+antiban on/off` ou `+antiban max <nombre>/<durée>`')
    ]});
  }
};
