import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

const TYPES = ['default', 'vanity', 'unknown'];

export default {
  name: 'joinmessage',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Gérer le serveur" requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.joinmessage) cfg.joinmessage = { default: null, vanity: null, unknown: null };

    const type = (args[0] || '').toLowerCase();

    // +joinmessage (sans args) → affiche les messages configurés
    if (!type) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('⚙️ Join Messages')
          .addFields(
            { name: '📨 Default', value: cfg.joinmessage.default || 'Non configuré', inline: false },
            { name: '✨ Vanity', value: cfg.joinmessage.vanity || 'Non configuré', inline: false },
            { name: '❓ Unknown', value: cfg.joinmessage.unknown || 'Non configuré', inline: false }
          )
          .setDescription(
            '**Types:**\n' +
            '`default` — invitation normale\n' +
            '`vanity` — invitation via lien vanity du serveur\n' +
            '`unknown` — invitation inconnue\n\n' +
            '**Variables:** `{user}` `{username}` `{server}` `{membercount}` `{inviter}` `{invites}`\n' +
            '**Usage:** `+joinmessage <default/vanity/unknown> <texte>`'
          )
          .setFooter({ text: '© SupremeBots' })
      ]});
    }

    if (!TYPES.includes(type)) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Type invalide. Utilise `default`, `vanity` ou `unknown`.')
    ]});

    const text = args.slice(1).join(' ');

    if (!text) {
      // Reset ce type
      cfg.joinmessage[type] = null;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF9900).setDescription(`✅ Message \`${type}\` réinitialisé.`).setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    cfg.joinmessage[type] = text;
    saveGuildConfig(message.guild.id, cfg);

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x57F287)
        .setTitle(`✅ Message de join \`${type}\` configuré`)
        .setDescription(`\`\`\`${text}\`\`\``)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
