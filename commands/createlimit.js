import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'createlimit',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Administrateur" requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.createlimit) cfg.createlimit = { enabled: false, duration: 60 };

    const input = (args[0] || '').toLowerCase();

    if (!input) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('⚙️ Create Limit')
          .addFields(
            { name: 'Statut',  value: cfg.createlimit.enabled ? '🟢 Activé' : '🔴 Désactivé', inline: true },
            { name: 'Cooldown', value: cfg.createlimit.enabled ? `${cfg.createlimit.duration}s` : 'Aucun', inline: true }
          )
          .setDescription('**Usage:**\n`+createlimit <durée>` — ex: `+createlimit 60` (60 secondes entre chaque création)\n`+createlimit clear` — désactive le create limit')
          .setFooter({ text: '© SupremeBots' })
      ]});
    }

    if (input === 'clear') {
      cfg.createlimit.enabled = false;
      cfg.createlimit.duration = 60;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription('🔴 Create limit **désactivé**.')
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    const duration = parseInt(input);
    if (!duration || duration < 1) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription('❌ Durée invalide.\n**Usage:** `+createlimit <secondes>` — ex: `+createlimit 60`')
    ]});

    cfg.createlimit.enabled = true;
    cfg.createlimit.duration = duration;
    saveGuildConfig(message.guild.id, cfg);

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x57F287)
        .setTitle('✅ Create Limit activé')
        .setDescription(`Un cooldown de **${duration}s** est maintenant appliqué entre chaque création de salon/rôle.\nTout membre dépassant cette limite sera derank + kick.`)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
