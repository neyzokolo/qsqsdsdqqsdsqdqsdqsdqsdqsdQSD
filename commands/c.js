import { EmbedBuilder } from 'discord.js';

export default {
  name: 'c',
  async execute(message, args) {
    // Supprime le message de commande
    try {
      await message.delete();
    } catch (err) {
      // Ignore si le bot n'a pas la permission de supprimer
    }

    // Envoie le message de confirmation
    return message.channel.send({ 
      content: '@everyone',
      embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('✅ Commande Reçue')
          .setDescription('Merci de patienter, votre commande arrive bientôt !\n\n**Elle sera livrée d\'ici 24h.**')
          .setFooter({ text: '© SupremeBots' })
          .setTimestamp()
      ]
    });
  }
};
