import { EmbedBuilder } from 'discord.js';

const CHANGELOGS = [
  {
    version: 'v2.0.0',
    date: '2026-04-14',
    changes: [
      '✅ Système antiraid complet (antiban, antikick, antichannel, antirole, antiemote, antisticker, antithread, antiunban, antiupdate, antideco, antibot, antijoin)',
      '✅ Commande +secur pour gérer tous les modules antiraid',
      '✅ Commande +punition pour configurer les sanctions',
      '✅ Commande +pingraid pour configurer les pings de raid',
      '✅ Système de giveaway interactif avec menu de configuration',
      '✅ Constructeur d\'embed amélioré avec menu déroulant',
      '✅ Commandes de présence (+dnd, +idle, +invisible, +online, +compet, +custom, +listen, +playto, +stream, +watch)',
      '✅ Commandes Bot Control (+mp, +say, +revive, +serverlist, +invite, +leave, +set, +mainprefix)',
      '✅ Système blacklist amélioré (+bl, +unbl, +blinfo, +bl-logs)',
      '✅ Système whitelist amélioré (+wl, +unwl avec support rôles)',
      '✅ Commande +calculatrice interactive',
      '✅ Commande +lockjeton pour verrouiller des salons',
      '✅ Commande +theme pour personnaliser la couleur des embeds',
      '✅ Commande +buyer / +unbuyer pour gérer les buyers',
      '✅ Commande +change on/off pour activer/désactiver des commandes',
      '✅ Commande +listoff pour voir les commandes désactivées',
    ]
  },
  {
    version: 'v1.5.0',
    date: '2026-03-01',
    changes: [
      '✅ Système de tickets amélioré',
      '✅ Système de modmail',
      '✅ Commandes de modération (+ban, +kick, +mute, +warn)',
      '✅ Système de logs (+autologs, +modlogs, +msglogs)',
      '✅ Antilink et antispam',
      '✅ Système de backup',
      '✅ Compteurs automatiques',
    ]
  },
  {
    version: 'v1.0.0',
    date: '2026-01-01',
    changes: [
      '✅ Lancement initial du bot',
      '✅ Commandes de base',
      '✅ Système de préfixe personnalisé',
      '✅ Système de whitelist',
    ]
  }
];

export default {
  name: 'changelog',
  async execute(message, args) {
    const page = Math.max(1, Math.min(parseInt(args[0]) || 1, CHANGELOGS.length));
    const log = CHANGELOGS[page - 1];

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle(`📋 Changelog ${log.version}`)
        .setDescription(log.changes.join('\n'))
        .setFooter({ text: `Version ${log.version} • ${log.date} • Page ${page}/${CHANGELOGS.length} • +changelog <page>` })
        .setTimestamp()
    ]});
  }
};
