import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'leveling',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Administrateur" requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.leveling) cfg.leveling = { enabled: true };

    const mode = (args[0] || '').toLowerCase();

    if (!mode) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setDescription(`**Leveling:** ${cfg.leveling.enabled !== false ? '🟢 Activé' : '🔴 Désactivé'}\n**Usage:** \`+leveling on\` / \`+leveling off\``)
      ]});
    }

    if (mode === 'on') {
      cfg.leveling.enabled = true;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription('✅ Système de leveling **activé**.')
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (mode === 'off') {
      cfg.leveling.enabled = false;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription('🔴 Système de leveling **désactivé**.')
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+leveling on` / `+leveling off`')
    ]});
  }
};
