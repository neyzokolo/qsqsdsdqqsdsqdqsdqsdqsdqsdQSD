import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

const PRESETS = {
  bleu:    0x2B5CFF,
  rouge:   0xFF0000,
  vert:    0x57F287,
  orange:  0xFF9900,
  violet:  0x9B59B6,
  rose:    0xFF69B4,
  jaune:   0xFFFF00,
  blanc:   0xFFFFFF,
  noir:    0x000000,
  cyan:    0x00FFFF,
};

export default {
  name: 'theme',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Administrateur" requise.')
      ]});
    }

    const input = (args[0] || '').toLowerCase();

    if (!input) {
      const cfg = getGuildConfig(message.guild.id);
      const current = cfg.embedColor || 0x2B5CFF;
      const presetList = Object.entries(PRESETS).map(([k, v]) => `\`${k}\` — #${v.toString(16).padStart(6, '0').toUpperCase()}`).join('\n');
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(current)
          .setTitle('🎨 Thème des embeds')
          .setDescription(`**Couleur actuelle:** \`#${current.toString(16).padStart(6, '0').toUpperCase()}\`\n\n**Couleurs disponibles:**\n${presetList}\n\nOu utilise un code hex: \`+theme #FF5733\``)
          .setFooter({ text: '© SupremeBots' })
      ]});
    }

    // Résolution couleur
    let color;
    if (PRESETS[input] !== undefined) {
      color = PRESETS[input];
    } else {
      const hex = input.startsWith('#') ? input.slice(1) : input;
      if (!/^[0-9a-fA-F]{6}$/.test(hex)) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription('❌ Couleur invalide. Utilise un nom (`bleu`, `rouge`...) ou un code hex (`#FF5733`).')
      ]});
      color = parseInt(hex, 16);
    }

    const cfg = getGuildConfig(message.guild.id);
    cfg.embedColor = color;
    saveGuildConfig(message.guild.id, cfg);

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(color)
        .setTitle('✅ Thème mis à jour')
        .setDescription(`La couleur des embeds a été définie sur **#${color.toString(16).padStart(6, '0').toUpperCase()}**.`)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
