import { EmbedBuilder } from 'discord.js';
import fs from 'fs';

const ADMIN_IDS = ['1451656101270388847', '1451672984883564684', '1497313085667672224'];

if (!global.buyers) global.buyers = [];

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
  name: 'buyer',
  async execute(message, args, client) {
    // Vérifie si l'utilisateur est admin du bot OU buyer global
    const isAdmin = ADMIN_IDS.includes(message.author.id);
    const isBuyer = global.buyers?.some(b => b.id === message.author.id);
    
    if (!isAdmin && !isBuyer) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('⛔ Permission refusée.')
      ]});
    }

    // +buyer (sans args) → liste
    if (!args[0]) {
      if (!global.buyers.length) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF9900).setDescription('⚠️ Aucun buyer enregistré.')
      ]});

      const entries = await Promise.all(global.buyers.map(async (b, i) => {
        const user = await client.users.fetch(b.id).catch(() => null);
        return `\`${i + 1}\` ${user ? `**${user.tag}**` : `ID: \`${b.id}\``} — ajouté <t:${Math.floor(b.addedAt / 1000)}:R>`;
      }));

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('💰 Liste des buyers')
          .setDescription(entries.join('\n'))
          .setFooter({ text: `${global.buyers.length} buyer(s)` }).setTimestamp()
      ]});
    }

    // +buyer @membre ou ID → ajoute
    const user = message.mentions.users.first()
      || (args[0] ? await client.users.fetch(args[0]).catch(() => null) : null);

    if (!user) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription('❌ Membre introuvable.\n**Usage:** `+buyer @membre` ou `+buyer <ID>`')
    ]});

    if (global.buyers.find(b => b.id === user.id)) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF9900).setDescription(`⚠️ **${user.tag}** est déjà buyer.`)
    ]});

    global.buyers.push({ id: user.id, addedAt: Date.now(), addedBy: message.author.id });
    
    // Sauvegarde dans data/config.json
    const saved = saveBuyersToConfig();

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x57F287)
        .setTitle('✅ Buyer ajouté')
        .setDescription(`**${user.tag}** a été ajouté comme buyer${saved ? ' et sauvegardé' : ' (erreur sauvegarde)'}.`)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
