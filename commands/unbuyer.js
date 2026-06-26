import { EmbedBuilder } from 'discord.js';
import fs from 'fs';

const ADMIN_IDS = ['1451656101270388847', '1451672984883564684', '1497313085667672224'];

// Fonction pour sauvegarder les buyers dans data/config.json ET recharger en mémoire
function saveBuyersToConfig() {
  try {
    const configPath = './data/config.json';
    let config = {};
    
    if (fs.existsSync(configPath)) {
      config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    }
    
    config._globalBuyers = global.buyers;
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
    
    // CRITIQUE: Recharge global.buyers depuis le fichier pour synchroniser la mémoire
    global.buyers = config._globalBuyers;
    
    console.log(`✅ ${global.buyers.length} buyer(s) sauvegardé(s) et rechargé(s) en mémoire`);
    return true;
  } catch (err) {
    console.error('❌ Erreur sauvegarde buyers:', err.message);
    return false;
  }
}

export default {
  name: 'unbuyer',
  async execute(message, args, client) {
    // Vérifie si l'utilisateur est admin du bot OU buyer global
    const isAdmin = ADMIN_IDS.includes(message.author.id);
    const isBuyer = global.buyers?.some(b => b.id === message.author.id);
    
    if (!isAdmin && !isBuyer) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('⛔ Permission refusée.')
      ]});
    }

    if (!global.buyers) global.buyers = [];

    const user = message.mentions.users.first()
      || (args[0] ? await client.users.fetch(args[0]).catch(() => null) : null);

    if (!user) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription('❌ Mentionne un membre ou fournis son ID.\n**Usage:** `+unbuyer @membre`')
    ]});

    if (!global.buyers.find(b => b.id === user.id)) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF9900).setDescription(`⚠️ **${user.tag}** n'est pas buyer.`)
    ]});

    global.buyers = global.buyers.filter(b => b.id !== user.id);
    
    // Sauvegarde dans data/config.json
    const saved = saveBuyersToConfig();

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x57F287)
        .setTitle('✅ Buyer supprimé')
        .setDescription(`**${user.tag}** a été retiré des buyers${saved ? ' et sauvegardé' : ' (erreur sauvegarde)'}.`)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
