import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'antirole',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Administrateur" requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.antirole) cfg.antirole = { enabled: false, max: 3, duration: 10 };

    const mode = (args[0] || '').toLowerCase();

    if (!mode) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('⚙️ Antirole')
          .addFields(
            { name: 'Statut',      value: cfg.antirole.enabled ? '🟢 Activé' : '🔴 Désactivé', inline: true },
            { name: 'Max actions', value: `${cfg.antirole.max}`, inline: true },
            { name: 'Durée',       value: `${cfg.antirole.duration}s`, inline: true }
          )
          .setDescription('**Usage:** `+antirole on` / `+antirole off` / `+antirole max <nombre>`')
          .setFooter({ text: '© SupremeBots' })
      ]});
    }

    if (mode === 'on') {
      cfg.antirole.enabled = true;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription(`✅ Antirole **activé** — max **${cfg.antirole.max}** actions en **${cfg.antirole.duration}s**.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (mode === 'off') {
      cfg.antirole.enabled = false;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription('🔴 Antirole **désactivé**.')
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (mode === 'max') {
      const val = parseInt(args[1]);
      if (!val || val < 1) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Précise un nombre valide.\n**Usage:** `+antirole max <nombre>`')
      ]});
      cfg.antirole.max = val;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription(`✅ Maximum d'actions fixé à **${val}**.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription('❌ Usage: `+antirole on/off` ou `+antirole max <nombre>`')
    ]});
  }
};
