import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'welcome',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Gérer le serveur" requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.welcome) cfg.welcome = { enabled: false, mode: 'text', channelId: null, joinCounts: {} };

    const sub = (args[0] || '').toLowerCase();
    const isEmbedMode = sub === 'embed';
    const channel = isEmbedMode
      ? (message.mentions.channels.first() || null)
      : (message.mentions.channels.first() || null);

    if (sub === 'off' || sub === 'del') {
      cfg.welcome.enabled = false;
      cfg.welcome.channelId = null;
      cfg.welcome.mode = 'text';
      saveGuildConfig(message.guild.id, cfg);

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription('🔴 Welcome désactivé.')
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (!channel) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('⚙️ Welcome')
          .setDescription('**Usage:** `+welcome #salon` ou `+welcome embed #salon`\n`+welcome off` pour désactiver.')
          .addFields(
            { name: 'Statut', value: cfg.welcome.enabled ? '🟢 Activé' : '🔴 Désactivé', inline: true },
            { name: 'Mode', value: cfg.welcome.mode === 'embed' ? 'Embed' : 'Texte', inline: true },
            { name: 'Salon', value: cfg.welcome.channelId ? `<#${cfg.welcome.channelId}>` : 'Non défini', inline: true }
          )
          .setFooter({ text: '© SupremeBots' })
      ]});
    }

    cfg.welcome.enabled = true;
    cfg.welcome.mode = isEmbedMode ? 'embed' : 'text';
    cfg.welcome.channelId = channel.id;
    if (!cfg.welcome.joinCounts) cfg.welcome.joinCounts = {};
    saveGuildConfig(message.guild.id, cfg);

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x57F287)
        .setTitle('✅ Welcome configuré')
        .setDescription(`Les messages de bienvenue seront envoyés dans ${channel} en mode **${cfg.welcome.mode === 'embed' ? 'embed' : 'texte'}**.`)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
