import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

const DANGEROUS_PERMS = [
  'Administrator', 'ManageGuild', 'ManageRoles', 'ManageChannels',
  'BanMembers', 'KickMembers', 'ManageWebhooks', 'ManageMessages'
];

export default {
  name: 'antirank',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Administrateur" requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.antirank) cfg.antirank = { enabled: false, max: 3, duration: 10, type: 'danger' };
    if (!cfg.antirank.max) cfg.antirank.max = 3;
    if (!cfg.antirank.duration) cfg.antirank.duration = 10;

    const mode = (args[0] || '').toLowerCase();

    if (!mode) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('⚙️ Antirank')
          .addFields(
            { name: 'Statut',      value: cfg.antirank.enabled ? '🟢 Activé' : '🔴 Désactivé', inline: true },
            { name: 'Max actions', value: `${cfg.antirank.max}`, inline: true },
            { name: 'Durée',       value: `${cfg.antirank.duration}s`, inline: true },
            { name: 'Type',        value: cfg.antirank.type, inline: true }
          )
          .setDescription('**Usage:** `+antirank on/off` / `+antirank max <nombre>` / `+antirank type <danger/all>`')
          .setFooter({ text: '© SupremeBots' })
      ]});
    }

    if (mode === 'on') {
      cfg.antirank.enabled = true;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription(`✅ Antirank **activé** — type: **${cfg.antirank.type}**.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (mode === 'off') {
      cfg.antirank.enabled = false;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription('🔴 Antirank **désactivé**.')
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (mode === 'max') {
      const val = parseInt(args[1]);
      if (!val || val < 1) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Précise un nombre valide.\n**Usage:** `+antirank max <nombre>`')
      ]});
      cfg.antirank.max = val;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription(`✅ Maximum d'attributions fixé à **${val}**.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (mode === 'type') {
      const type = (args[1] || '').toLowerCase();
      if (!['danger', 'all'].includes(type)) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+antirank type <danger/all>`\n- `danger` — bloque les rôles avec permissions dangereuses\n- `all` — bloque toute attribution de rôle')
      ]});
      cfg.antirank.type = type;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription(`✅ Type antirank défini sur **${type}**.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription('❌ Usage: `+antirank on/off` / `+antirank max <nombre>` / `+antirank type <danger/all>`')
    ]});
  }
};
