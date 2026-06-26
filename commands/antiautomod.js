import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'antiautomod',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Administrateur" requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.antiautomod) cfg.antiautomod = { enabled: false, max: 3 };

    const mode = (args[0] || '').toLowerCase();

    if (!mode) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('⚙️ Antiautomod')
          .addFields(
            { name: 'Statut', value: cfg.antiautomod.enabled ? '🟢 Activé' : '🔴 Désactivé', inline: true },
            { name: 'Max actions', value: `${cfg.antiautomod.max}`, inline: true }
          )
          .setDescription('**Usage:** `+antiautomod on` / `+antiautomod off` / `+antiautomod max <nombre>`')
          .setFooter({ text: '© SupremeBots' })
      ]});
    }

    if (mode === 'on') {
      cfg.antiautomod.enabled = true;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription('✅ Antiautomod **activé**.')
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (mode === 'off') {
      cfg.antiautomod.enabled = false;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription('🔴 Antiautomod **désactivé**.')
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (mode === 'max') {
      const val = parseInt(args[1]);
      if (!val || val < 1) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Précise un nombre valide.\n**Usage:** `+antiautomod max <nombre>`')
      ]});
      cfg.antiautomod.max = val;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription(`✅ Maximum d'actions automod fixé à **${val}**.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription('❌ Usage: `+antiautomod on/off` ou `+antiautomod max <nombre>`')
    ]});
  }
};
