import { EmbedBuilder } from 'discord.js';
import { readLicenses } from '../managelicense/database.js';

export default {
  name: 'mybots',
  async execute(message) {
    const licenses = readLicenses();
    const userLicenses = licenses.filter(l => l.userId === message.author.id);

    if (!userLicenses.length) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF9900)
        .setDescription('⚠️ Tu n\'as aucun bot enregistré.\nContacte un admin pour obtenir une licence.')
    ]});

    const now = Date.now();
    const fields = userLicenses.map((l, i) => {
      const expired = l.expiresAt && l.expiresAt < now;
      const expireText = l.expiresAt === null
        ? '♾️ Lifetime'
        : expired
          ? `❌ Expiré <t:${Math.floor(l.expiresAt / 1000)}:R>`
          : `✅ <t:${Math.floor(l.expiresAt / 1000)}:F> (<t:${Math.floor(l.expiresAt / 1000)}:R>)`;

      return {
        name: `🤖 Bot ${i + 1} — \`${l.licenseKey}\``,
        value: [
          `**Bot ID:** \`${l.botId || 'N/A'}\``,
          `**Statut:** ${l.deployed ? '🟢 Déployé' : '🔴 Non déployé'}`,
          `**Expiration:** ${expireText}`,
          `**Créé le:** <t:${Math.floor(l.createdAt / 1000)}:F>`
        ].join('\n'),
        inline: false
      };
    });

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle('🤖 Mes bots')
        .addFields(fields)
        .setFooter({ text: `${userLicenses.length} licence(s) • ${message.author.tag}` })
        .setTimestamp()
    ]});
  }
};
