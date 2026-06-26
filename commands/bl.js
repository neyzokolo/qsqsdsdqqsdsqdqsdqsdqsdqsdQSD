import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import fs from 'fs';

const BLACKLIST_FILE = './data/blacklist.json';

function ensureBlacklistFile() {
  if (!fs.existsSync('./data')) fs.mkdirSync('./data');
  if (!fs.existsSync(BLACKLIST_FILE)) {
    fs.writeFileSync(BLACKLIST_FILE, JSON.stringify([], null, 2));
  }
}

function readBlacklist() {
  ensureBlacklistFile();
  return JSON.parse(fs.readFileSync(BLACKLIST_FILE, 'utf8'));
}

function saveBlacklist(blacklist) {
  ensureBlacklistFile();
  fs.writeFileSync(BLACKLIST_FILE, JSON.stringify(blacklist, null, 2));
}

export default {
  name: 'bl',
  async execute(message, args, client) {
    // Vérification : seuls les buyers/admins peuvent gérer la blacklist
    const isBuyer = global.buyers?.includes(message.author.id);
    const isAdmin = message.member.permissions.has(PermissionFlagsBits.Administrator);

    if (!isBuyer && !isAdmin) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Seuls les buyers peuvent gérer la blacklist.')
      ]});
    }

    const sub = args[0]?.toLowerCase();

    // +bl list → Affiche la blacklist
    if (!sub || sub === 'list') {
      const blacklist = readBlacklist();
      
      if (!blacklist.length) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0x2B5CFF).setDescription('📋 Aucun utilisateur blacklisté.')
        ]});
      }

      const embed = new EmbedBuilder().setColor(0xFF0000)
        .setTitle('🚫 Blacklist Globale')
        .setDescription(`**${blacklist.length}** utilisateur(s) blacklisté(s)`)
        .setTimestamp();

      for (const entry of blacklist.slice(0, 25)) {
        const reason = entry.reason || 'Aucune raison';
        const date = `<t:${Math.floor(entry.timestamp / 1000)}:R>`;
        embed.addFields({ 
          name: `👤 ${entry.username || 'Inconnu'}`, 
          value: `ID: \`${entry.userId}\`\nRaison: ${reason}\nAjouté: ${date}\nPar: <@${entry.addedBy}>`, 
          inline: false 
        });
      }

      return message.channel.send({ embeds: [embed] });
    }

    // +bl add @user [raison] → Ajoute à la blacklist et bannit partout
    if (sub === 'add') {
      const user = message.mentions.users.first();
      
      if (!user) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+bl add @user [raison]`')
        ]});
      }

      const reason = args.slice(2).join(' ') || 'Aucune raison spécifiée';
      const blacklist = readBlacklist();

      // Vérifie si déjà blacklisté
      if (blacklist.find(b => b.userId === user.id)) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF9900).setDescription(`⚠️ ${user.tag} est déjà blacklisté.`)
        ]});
      }

      // Ajoute à la blacklist
      blacklist.push({
        userId: user.id,
        username: user.tag,
        reason,
        timestamp: Date.now(),
        addedBy: message.author.id
      });
      saveBlacklist(blacklist);

      // Bannit sur tous les serveurs
      const guilds = client.guilds.cache;
      let banned = 0;
      let failed = 0;

      await message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF9900).setDescription(`⏳ Bannissement de ${user.tag} sur tous les serveurs...`)
      ]});

      for (const [, guild] of guilds) {
        try {
          await guild.members.ban(user.id, { reason: `[BLACKLIST GLOBALE] ${reason}` });
          banned++;
        } catch (err) {
          failed++;
        }
      }

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setTitle('🚫 Utilisateur Blacklisté')
          .setDescription(`${user.tag} a été ajouté à la blacklist globale et banni de tous les serveurs.`)
          .addFields(
            { name: '👤 Utilisateur', value: `${user.tag} (\`${user.id}\`)`, inline: false },
            { name: '📝 Raison', value: reason, inline: false },
            { name: '✅ Bannis', value: `${banned} serveur(s)`, inline: true },
            { name: '❌ Échoués', value: `${failed} serveur(s)`, inline: true },
            { name: '👮 Par', value: `${message.author.tag}`, inline: true }
          )
          .setTimestamp()
      ]});
    }

    // +bl remove @user → Retire de la blacklist
    if (sub === 'remove' || sub === 'del') {
      const user = message.mentions.users.first() || { id: args[1] };
      
      if (!user.id) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+bl remove @user` ou `+bl remove <ID>`')
        ]});
      }

      const blacklist = readBlacklist();
      const index = blacklist.findIndex(b => b.userId === user.id);

      if (index === -1) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF9900).setDescription(`⚠️ Cet utilisateur n'est pas blacklisté.`)
        ]});
      }

      const removed = blacklist.splice(index, 1)[0];
      saveBlacklist(blacklist);

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('✅ Utilisateur Retiré de la Blacklist')
          .setDescription(`${removed.username} (\`${removed.userId}\`) a été retiré de la blacklist globale.`)
          .addFields({ name: '⚠️ Note', value: 'Les bans existants ne sont pas automatiquement retirés. Tu dois les débannir manuellement sur chaque serveur.', inline: false })
          .setFooter({ text: `Par ${message.author.tag}` })
          .setTimestamp()
      ]});
    }

    // Usage
    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setTitle('🚫 Blacklist Globale')
        .setDescription('**Commandes disponibles:**\n\n`+bl list` - Voir la blacklist\n`+bl add @user [raison]` - Ajouter à la blacklist\n`+bl remove @user` - Retirer de la blacklist')
    ]});
  }
};
