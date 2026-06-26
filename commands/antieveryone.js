import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'antieveryone',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Administrateur" requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.antieveryone) cfg.antieveryone = { enabled: false, max: 3, duration: 10, type: 'delete' };

    const mode = (args[0] || '').toLowerCase();

    if (!mode) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('⚙️ Antieveryone')
          .addFields(
            { name: 'Statut',      value: cfg.antieveryone.enabled ? '🟢 Activé' : '🔴 Désactivé', inline: true },
            { name: 'Max actions', value: `${cfg.antieveryone.max}`, inline: true },
            { name: 'Durée',       value: `${cfg.antieveryone.duration}s`, inline: true },
            { name: 'Type',        value: cfg.antieveryone.type, inline: true }
          )
          .setDescription('**Usage:**\n`+antieveryone on/off`\n`+antieveryone max <nombre>`\n`+antieveryone type <renew/delete>`')
          .setFooter({ text: '© SupremeBots' })
      ]});
    }

    if (mode === 'on') {
      cfg.antieveryone.enabled = true;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription(`✅ Antieveryone **activé** — type: **${cfg.antieveryone.type}**.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (mode === 'off') {
      cfg.antieveryone.enabled = false;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription('🔴 Antieveryone **désactivé**.')
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (mode === 'max') {
      const val = parseInt(args[1]);
      if (!val || val < 1) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Précise un nombre valide.\n**Usage:** `+antieveryone max <nombre>`')
      ]});
      cfg.antieveryone.max = val;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription(`✅ Maximum fixé à **${val}**.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (mode === 'type') {
      const type = (args[1] || '').toLowerCase();
      if (!['renew', 'delete'].includes(type)) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Type invalide.\n**Usage:** `+antieveryone type <renew/delete>`\n- `delete` — supprime le message\n- `renew` — recrée le salon')
      ]});
      cfg.antieveryone.type = type;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription(`✅ Type antieveryone défini sur **${type}**.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription('❌ Usage: `+antieveryone on/off` / `+antieveryone max <nombre>` / `+antieveryone type <renew/delete>`')
    ]});
  }
};
