import { EmbedBuilder } from 'discord.js';

export default {
  name: 'ltc',
  async execute(message, args) {
    // Supprime le message de commande
    try {
      await message.delete();
    } catch (err) {
      // Ignore si le bot n'a pas la permission de supprimer
    }

    // Envoie le message avec l'adresse Litecoin
    return message.channel.send({ 
      content: '@everyone',
      embeds: [
        new EmbedBuilder().setColor(0x345D9D)
          .setTitle('💎 Litecoin (LTC)')
          .setDescription('Pour effectuer un paiement en Litecoin, utilise l\'adresse ci-dessous :')
          .addFields(
            { name: '🔗 Adresse LTC', value: '```Lc2VPZXPoc4XeLXf5dVDUDM2wpojJq6GBX```', inline: false },
            { name: '📸 Après le paiement', value: '**Envoie une capture d\'écran de la confirmation de paiement dans ce salon pour valider ta commande.**', inline: false }
          )
          .setThumbnail('https://cryptologos.cc/logos/litecoin-ltc-logo.png')
          .setFooter({ text: '© SupremeBots' })
          .setTimestamp()
      ]
    });
  }
};
