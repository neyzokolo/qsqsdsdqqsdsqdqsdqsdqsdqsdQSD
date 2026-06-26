import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'joindm',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Gérer le serveur" requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.joindm) cfg.joindm = { enabled: false, message: null };

    const sub = (args[0] || '').toLowerCase();

    if (!sub) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('⚙️ Join DM')
          .addFields(
            { name: 'Statut',  value: cfg.joindm.enabled ? '🟢 Activé' : '🔴 Désactivé', inline: true },
            { name: 'Message', value: cfg.joindm.message || 'Aucun', inline: false }
          )
          .setDescription('**Variables:** `{user}` `{username}` `{server}` `{membercount}`\n**Usage:** `+joindm set <texte>` / `+joindm del`')
          .setFooter({ text: '© SupremeBots' })
      ]});
    }

    if (sub === 'del') {
      cfg.joindm.enabled = false;
      cfg.joindm.message = null;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription('🔴 Join DM **désactivé**.')
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (sub === 'set') {
      const text = args.slice(1).join(' ');
      if (!text) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Précise un message.\n**Usage:** `+joindm set <texte>`')
      ]});
      cfg.joindm.enabled = true;
      cfg.joindm.message = text;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setTitle('✅ Join DM configuré')
          .setDescription(`Message défini :\n\`\`\`${text}\`\`\``)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+joindm set <texte>` / `+joindm del`')
    ]});
  }
};
