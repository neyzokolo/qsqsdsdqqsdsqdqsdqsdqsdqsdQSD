import { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { getGuildConfig } from '../utils/store.js';

export default {
  name: 'paiement',
  async execute(message, args) {
    // Supprime le message de commande
    try {
      await message.delete();
    } catch (err) {
      // Ignore si le bot n'a pas la permission de supprimer
    }

    // Crée les boutons
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('payment_paypal')
        .setLabel('💳 PayPal')
        .setStyle(ButtonStyle.Primary),
      new ButtonBuilder()
        .setCustomId('payment_ltc')
        .setLabel('💎 Litecoin (LTC)')
        .setStyle(ButtonStyle.Success)
    );

    // Envoie le message avec les boutons
    return message.channel.send({ 
      content: '@everyone',
      embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('💰 Méthodes de Paiement')
          .setDescription('Choisis ta méthode de paiement en cliquant sur un bouton ci-dessous :')
          .addFields(
            { name: '💳 PayPal', value: 'Paiement rapide et sécurisé', inline: true },
            { name: '💎 Litecoin', value: 'Paiement en crypto-monnaie', inline: true }
          )
          .setFooter({ text: '© SupremeBots' })
          .setTimestamp()
      ],
      components: [row]
    });
  },

  // Gestion des interactions avec les boutons
  async handleButton(interaction) {
    const cfg = getGuildConfig(interaction.guild.id);

    if (interaction.customId === 'payment_paypal') {
      // Vérifie si le lien PayPal est configuré
      if (!cfg.paypalLink) {
        return interaction.reply({ 
          embeds: [
            new EmbedBuilder().setColor(0xFF9900)
              .setDescription('⚠️ Aucun lien PayPal n\'a été configuré.')
          ],
          ephemeral: true
        });
      }

      // Envoie les infos PayPal (seulement visible par la personne qui clique)
      return interaction.reply({
        embeds: [
          new EmbedBuilder().setColor(0x0070BA)
            .setTitle('💳 PayPal')
            .setDescription('Pour effectuer un paiement, utilise le lien ci-dessous :')
            .addFields(
              { name: '🔗 Lien PayPal', value: cfg.paypalLink, inline: false },
              { name: '⚠️ Important', value: '**Paye bien en PROCHE (Amis et Famille) !**', inline: false },
              { name: '📸 Après le paiement', value: '**Envoie une capture d\'écran de la confirmation de paiement dans ce salon pour valider ta commande.**', inline: false }
            )
            .setThumbnail('https://cdn-icons-png.flaticon.com/512/174/174861.png')
            .setTimestamp()
        ],
        ephemeral: true
      });
    }

    if (interaction.customId === 'payment_ltc') {
      // Envoie les infos Litecoin (seulement visible par la personne qui clique)
      return interaction.reply({
        embeds: [
          new EmbedBuilder().setColor(0x345D9D)
            .setTitle('💎 Litecoin (LTC)')
            .setDescription('Pour effectuer un paiement en Litecoin, utilise l\'adresse ci-dessous :')
            .addFields(
              { name: '🔗 Adresse LTC', value: '```Lc2VPZXPoc4XeLXf5dVDUDM2wpojJq6GBX```', inline: false },
              { name: '📸 Après le paiement', value: '**Envoie une capture d\'écran de la confirmation de paiement dans ce salon pour valider ta commande.**', inline: false }
            )
            .setThumbnail('https://cryptologos.cc/logos/litecoin-ltc-logo.png')
            .setTimestamp()
        ],
        ephemeral: true
      });
    }
  }
};
