import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig } from '../utils/store.js';

export default {
  name: 'listoff',
  async execute(message) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Administrateur" requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    const disabled = cfg.disabledCmds || [];

    if (!disabled.length) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x57F287).setDescription('✅ Aucune commande désactivée sur ce serveur.')
    ]});

    const lines = disabled.map((cmd, i) => `\`${i + 1}\` 🔴 \`+${cmd}\``).join('\n');

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setTitle('🔴 Commandes désactivées')
        .setDescription(lines)
        .setFooter({ text: `${disabled.length} commande(s) désactivée(s) • +change <commande> on pour réactiver` })
        .setTimestamp()
    ]});
  }
};
