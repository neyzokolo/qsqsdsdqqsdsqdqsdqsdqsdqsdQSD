import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'antideco',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Administrateur" requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.antideco) cfg.antideco = { enabled: false, max: 3, duration: 10 };

    const mode = (args[0] || '').toLowerCase();

    if (!mode) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('⚙️ Antideco')
          .addFields(
            { name: 'Statut',      value: cfg.antideco.enabled ? '🟢 Activé' : '🔴 Désactivé', inline: true },
            { name: 'Max actions', value: `${cfg.antideco.max}`, inline: true },
            { name: 'Durée',       value: `${cfg.antideco.duration}s`, inline: true }
          )
          .setDescription('**Usage:** `+antideco on` / `+antideco off` / `+antideco max <nombre>`')
          .setFooter({ text: '© SupremeBots' })
      ]});
    }

    if (mode === 'on') {
      cfg.antideco.enabled = true;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription(`✅ Antideco **activé** — max **${cfg.antideco.max}** décos en **${cfg.antideco.duration}s**.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (mode === 'off') {
      cfg.antideco.enabled = false;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription('🔴 Antideco **désactivé**.')
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (mode === 'max') {
      const val = parseInt(args[1]);
      if (!val || val < 1) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Précise un nombre valide.\n**Usage:** `+antideco max <nombre>`')
      ]});
      cfg.antideco.max = val;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription(`✅ Maximum de déconnexions fixé à **${val}**.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription('❌ Usage: `+antideco on/off` ou `+antideco max <nombre>`')
    ]});
  }
};
