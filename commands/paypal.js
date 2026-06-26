import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'paypal',
  async execute(message, args) {
    const cfg = getGuildConfig(message.guild.id);

    // +paypal set <lien> → Configure le lien PayPal
    if (args[0]?.toLowerCase() === 'set') {
      // Vérification : seuls les buyers/admins peuvent configurer
      const isBuyer = global.buyers?.includes(message.author.id);
      const isAdmin = message.member.permissions.has(PermissionFlagsBits.Administrator);

      if (!isBuyer && !isAdmin) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Seuls les buyers peuvent configurer le lien PayPal.')
        ]});
      }

      const paypalLink = args.slice(1).join(' ').trim();
      
      if (!paypalLink) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+paypal set <lien>`\n\nExemple: `+paypal set https://paypal.me/tonpseudo`')
        ]});
      }

      // Sauvegarde le lien PayPal
      cfg.paypalLink = paypalLink;
      saveGuildConfig(message.guild.id, cfg);

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('✅ Lien PayPal configuré')
          .setDescription(`Le lien PayPal a été configuré avec succès.`)
          .addFields({ name: '💳 Lien', value: paypalLink, inline: false })
          .setFooter({ text: `Par ${message.author.tag}` })
          .setTimestamp()
      ]});
    }

    // +paypal → Affiche le lien PayPal
    // Supprime le message de commande
    try {
      await message.delete();
    } catch (err) {
      // Ignore si le bot n'a pas la permission de supprimer
    }

    if (!cfg.paypalLink) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF9900)
          .setDescription('⚠️ Aucun lien PayPal n\'a été configuré.\n\nUtilise `+paypal set <lien>` pour le configurer.')
      ]});
    }

    return message.channel.send({ 
      content: `@everyone`,
      embeds: [
        new EmbedBuilder().setColor(0x0070BA)
          .setTitle('💳 PayPal')
          .setDescription(`Pour effectuer un paiement, utilise le lien ci-dessous :`)
          .addFields(
            { name: '🔗 Lien PayPal', value: cfg.paypalLink, inline: false },
            { name: '⚠️ Important', value: '**Paye bien en PROCHE (Amis et Famille) !**', inline: false },
            { name: '📸 Après le paiement', value: '**Envoie une capture d\'écran de la confirmation de paiement dans ce salon pour valider ta commande.**', inline: false }
          )
          .setThumbnail('https://cdn-icons-png.flaticon.com/512/174/174861.png')
          .setTimestamp()
      ]
    });
  }
};
