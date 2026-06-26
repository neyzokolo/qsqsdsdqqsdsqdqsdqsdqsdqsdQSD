import {
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder
} from 'discord.js';

export function getHelpEmbed(category = 'moderation') {
  const embed = new EmbedBuilder()
    .setColor('#2b5cff')
    .setFooter({ text: '© SupremeBots' })
    .setTimestamp();


    
  if (category === 'moderation') {
    return embed
      .setTitle('Modération')
      .setDescription('Les paramètres mis entre `<>` sont obligatoires, contrairement aux paramètres mis entre `[]` qui sont facultatifs. Si tu as besoin d\'aide, utilise: `+help <commande>`.')
      .addFields(
        { name: '`+addrole <membre> <role>`', value: 'Permet de donner un ou des rôles a un membre' },
        { name: '`+ban <membre>`', value: 'Permet de bannir l\'utilisateur mentionné' },
        { name: '`+baninfo <membre>`', value: 'Permet d\'obtenir des informations sur un utilisateur banni' },
        { name: '`+banlist`', value: 'Permet de voir la liste des utilisateurs bannis' },
        { name: '`+clear [nombre] [membre]`', value: 'Permet de supprimer un certain nombre de messages' },
        { name: '`+delrole <membre> <role>`', value: 'Permet de supprimer un rôle à l\'utilisateur mentionné' },
        { name: '`+derank ignore <role/del>`', value: 'Permet d\'ignoré un rôle pour les derank ou de le supprimer' },
        { name: '`+derank <membre> [raison]`', value: 'Permet de derank un membre' },
        { name: '`+kick <membre> [raison]`', value: 'Permet de kick un utilisateur du server' },
        { name: '`+lock [salon/all]`', value: 'Permet de verrouiller un channel' },
        { name: '`+mute <membre> [j/h/m] [raison]`', value: 'Permet de mute l\'utilisateur mentionné' },
        { name: '`+sanctions clear <membre>`', value: 'Permet de supprimer les sanctions d\'un membre' },
        { name: '`+mute list`', value: 'Permet de visionner la liste des utilisateurs en timeout' },
        { name: '`+sanction <membre>`', value: 'Permet de voir les sanctions d\'un utilisateur' },
        { name: '`+sanctions clearall`', value: 'Permet de supprimer toutes les sanctions du serveur' },
        { name: '`+temprole <membre> <role> <durée>`', value: 'Permet de donner un ou des rôles temporaire à un membre' },
        { name: '`+temprole list`', value: 'Permet de visionner et de supprimer la liste des temps rôles' },
        { name: '`+unban <membre/all>`', value: 'Permet de débannir un membre' },
        { name: '`+unlock [salon/all]`', value: 'Permet de déverrouiller un salon' },
        { name: '`+unmute <membre/all>`', value: 'Permet d\'unmute un utilisateur' },
        { name: '`+voicemove <membre/channel> [channel]`', value: 'Permet de déplacer un utilisateur ou tous les utilisateurs dans un salon vocal' },
        { name: '`+warn <membre> [raison]`', value: 'Permet d\'avertir un utilisateur' }
      );
  }

  if (category === 'modsettings') {
    return embed
      .setTitle('Modération Settings')
      .setDescription('Les paramètres mis entre `<>` sont obligatoires, contrairement aux paramètres mis entre `[]` qui sont facultatifs. Si tu as besoin d\'aide, utilise: `+help <commande>`.')
      .addFields(
        { name: '`+antilink <on/off/max>`', value: 'Permet de paramétrer l\'antilink' },
        { name: '`+antilink ignore <on/off>`', value: 'Permet de gérer l\'antilink dans un salon' },
        { name: '`+antilink sanction on/off`', value: 'Permet d\'activer/désactiver la sanction de l\'antilink' },
        { name: '`+antilink type <invites/all>`', value: 'Permet de paramétrer l\'antilink pour les invitations ou pour tous les liens' },
        { name: '`+antirank type <danger/all>`', value: 'Permet de paramétrer l\'antirank pour les rôles dangereux ou pour tous les rôles' },
        { name: '`+antispam <on/off/max>`', value: 'Permet de paramétrer l\'antispam' },
        { name: '`+antispam gestion`', value: 'Permet de gérer les differents paramètre de l\'antispam' },
        { name: '`+fivem`', value: 'Permet d\'établir une Connexion à votre serveur FiveM/RedM' },
        { name: '`+public <allow/deny/list> <salon/catégorie>`', value: 'Permet de whitelister/unwhitelister un salon ou catégorie des commandes publiques' },
        { name: '`+settings`', value: 'Permet d\'afficher les paramètres du bot sur le serveur' }
      );
  }

  if (category === 'logs') {
    return embed
      .setTitle('Logs')
      .setDescription('Les paramètres mis entre `<>` sont obligatoires, contrairement aux paramètres mis entre `[]` qui sont facultatifs. Si tu as besoin d\'aide, utilise: `+help <commande>`.')
      .addFields(
        { name: '`+autologs`', value: 'Permet de créer automatiquement les salons de logs' },
        { name: '`+boostlogs <on/off> [salon]`', value: 'Permet de gérer les logs de boost' },
        { name: '`+captchalogs <on/off> [salon]`', value: 'Permet de gérer les logs de captcha' },
        { name: '`+modlogs <on/off> [salon]`', value: 'Permet de gérer les logs de modération' },
        { name: '`+msglogs <on/off> [salon]`', value: 'Permet de gérer les logs de messages' },
        { name: '`+msglogs ignore on <salon/catégorie>`', value: 'Permet d\'ignorer les messages de salon/catégorie' },
        { name: '`+raidlogs <on/off> [salon]`', value: 'Permet de gérer les logs de raid' },
        { name: '`+rolelogs <on/off> [salon]`', value: 'Permet de gérer les logs de rôle' },
        { name: '`+voicelogs <on/off> [salon]`', value: 'Permet de gérer les logs vocaux' }
      );
  }

  if (category === 'serverconfig') {
    return embed
      .setTitle('Server Config')
      .setDescription('Les paramètres mis entre `<>` sont obligatoires, contrairement aux paramètres mis entre `[]` qui sont facultatifs. Si tu as besoin d\'aide, utilise: `+help <commande>`.')
      .addFields(
        { name: '`+add <membre>`', value: 'Permet d\'ajouter un ou des membres au ticket' },
        { name: '`+autopublish [all] <on/off> [salon]`', value: 'Permet de paramétrer l\'autopublish' },
        { name: '`+automods <on/off>`', value: 'Permet de paramétrer l\'automod' },
        { name: '`+autoperm`', value: 'Permet de configurer les permissions automatiquement' },
        { name: '`+captcha`', value: 'Permet de configurer le système de captcha' },
        { name: '`+change <commande> <1/2/3/4/5/public>`', value: 'Permet de changer la permission nécessaire pour utiliser une commande' },
        { name: '`+change remove <commande>`', value: 'Permet de réinitialiser la permission d\'une commande' },
        { name: '`+close`', value: 'Permet de fermer un ticket ou modmail' },
        { name: '`+counter`', value: 'Permet de voir, créer et modifier un compteur' },
        { name: '`+del <membre>`', value: 'Permet de retirer un ou des membres du ticket' },
        { name: '`+hidereply <on/off>`', value: 'Permet de gérer la réponse du bot dans le cas où l\'utilisateur n\'a pas de permissions' },
        { name: '`+modmail`', value: 'Permet de paramétrer les modmails du bot' },
        { name: '`+perm <numéro de perm> <set/remove> <role>`', value: 'Permet d\'ajouter ou de retirer un rôle attribué à une permission' },
        { name: '`+perm`', value: 'Permet de lister le rôle attribué à chaque permison du serveur' },
        { name: '`+prefix <prefix>`', value: 'Permet de changer le préfixe du bot sur le serveur' },
        { name: '`+rename <nom>`', value: 'Permet de renommer un ticket ou modmail' },
        { name: '`+rolemenu [messageID]`', value: 'Permet de créer ou de modifier un menu de rôles' },
        { name: '`+showpic <on/off> <channel>`', value: 'Permet de configurer le snipe de photo de profil' },
        { name: '`+slowmode <temps>`', value: 'Permet de mettre en slowmode un channel' },
        { name: '`+soutien [add/remove]`', value: 'Permets de lister les rôles de soutien' },
        { name: '`+soutien nolog <on/off>`', value: 'Permet d\'ignorer les logs de rôle en rapport avec les rôles de soutien' },
        { name: '`+ticket`', value: 'Permet d\'afficher le pannel des tickets' },
        { name: '`+piconly <add/remove> <channel>`', value: 'Permet de gérer les salons photos' }
      );
  }

  if (category === 'servergestion') {
    return embed
      .setTitle('Server Gestion')
      .setDescription('Les paramètres mis entre `<>` sont obligatoires, contrairement aux paramètres mis entre `[]` qui sont facultatifs. Si tu as besoin d\'aide, utilise: `+help <commande>`.')
      .addFields(
        { name: '`+addemoji <emoji>`', value: 'Permet de créer un émoji sur le serveur' },
        { name: '`+addsticker <sticker>`', value: 'Permet de créer un sticker sur le serveur' },
        { name: '`+autoreact [add/remove] [salon/numéro] [emoji]`', value: 'Permet de configurer l\'autoreact' },
        { name: '`+backup create <all/role/emoji/salon/ban>`', value: 'Permet de créer une backup personnalisé' },
        { name: '`+backup delete <ID>`', value: 'Permet de supprimer une backup' },
        { name: '`+backup info <ID>`', value: 'Permet de voir les informations d\'une backup (nom, créateur, date, etc.)' },
        { name: '`+backup list`', value: 'Permet de lister les backups' },
        { name: '`+backup load <ID>`', value: 'Permet de lancer une backup' },
        { name: '`+bringall <channel>`', value: 'Permet de déplacer tous les utilisateurs dans un salon vocal dans un autre salon vocal' },
        { name: '`+clearwb`', value: 'Permet de supprimer tous les webhook du serveur' },
        { name: '`+embed`', value: 'Permet de créer un embed personnalisé' },
        { name: '`+giveaway`', value: 'Permet de lancer un giveaway' },
        { name: '`+giveaway <list/end/reroll/pause/unpause/delete> <messageID>`', value: 'Permet de lister, terminer, mettre sur la pause ou de supprimer un giveaway' },
        { name: '`+giveaway reset`', value: 'Permet de réinitialiser les paramètres du giveaway' },
        { name: '`+gperm`', value: 'Permet de désactiver des permissions sur le serveur' },
        { name: '`+massiverole <role>`', value: 'Permet d\'ajouter un rôle à tous les membres du serveur' },
        { name: '`+openmodmail <membre>`', value: 'Permet d\'ouvrir un ticket manuellement avec un membre du serveur (ce membre ne reçoit pas de notification tant qu\'aucun message n\'est envoyé via le ticket)' },
        { name: '`+renew [salon]`', value: 'Permet de recréer un salon' },
        { name: '`+sync <catégorie/salon/all>`', value: 'Permet de synchroniser les permissions d\'un salon ou d\'une catégorie' },
        { name: '`+massiverole <rôle>`', value: 'Permet d\'ajouter un rôle à tous les membres du serveur' },
        { name: '`+unmassiverole <rôle>`', value: 'Permet d\'enlever un rôle à tous les utilisateurs du serveur' }
      );
  }

  if (category === 'antiraid') {
    return embed
      .setTitle('Antiraid')
      .setDescription('Les paramètres mis entre `<>` sont obligatoires, contrairement aux paramètres mis entre `[]` qui sont facultatifs. Si tu as besoin d\'aide, utilise: `+help <commande>`.')
      .addFields(
        { name: '`+antiautomod <on/off/max>`', value: 'Permet de paramétrer l\'antiautomod' },
        { name: '`+antiban <on/off/max>`', value: 'Permet de paramétrer l\'antiban' },
        { name: '`+antiban <nombre>/<durée>`', value: 'Permet de gérer le nombre de ban ou kick maximum en une durée donnée' },
        { name: '`+antibot <on/off/max>`', value: 'Permet de paramétrer l\'antibot' },
        { name: '`+antichannel <on/off/max>`', value: 'Permet de paramétrer l\'antichannel' },
        { name: '`+antideco <on/off/max>`', value: 'Permet de paramétrer l\'antideco' },
        { name: '`+antiemote <on/off/max>`', value: 'Permet de paramétrer l\'antiemote' },
        { name: '`+antieveryone <on/off/max>`', value: 'Permet de paramétrer l\'antieveryone' },
        { name: '`+antieveryone type <renew/delete>`', value: 'Permet de gérer la réaction de l\'antieveryone' },
        { name: '`+antijoin <on/off/max>`', value: 'Permet de paramétrer l\'antijoin' },
        { name: '`+antikick <on/off/max>`', value: 'Permet de paramétrer l\'antikick' },
        { name: '`+antirank <on/off/max>`', value: 'Permet de paramétrer l\'antirank' },
        { name: '`+antirole <on/off/max>`', value: 'Permet de paramétrer l\'antirole' },
        { name: '`+antisticker <on/off/max>`', value: 'Permet de paramétrer l\'antisticker' },
        { name: '`+antithread <on/off/max>`', value: 'Permet de paramétrer l\'antithread' },
        { name: '`+antiunban <on/off/max>`', value: 'Permet de paramétrer l\'antiunban' },
        { name: '`+antiupdate <on/off/max>`', value: 'Permet de paramétrer l\'antiupdate' },
        { name: '`+createlimit <temps/clear>`', value: 'Permet de paramétrer le create limit' },
        { name: '`+lockurl <on/off/max>`', value: '[Ne bloque pas le changement d\'url] Permet de paramétrer le lock url' },
        { name: '`+pingraid <everyone/here/buyers/owners/role>`', value: 'Permet de paramétrer le pingraid' },
        { name: '`+punition <all/module> <ban/kick/derank>`', value: 'Permet de gérer les punitions de l\'antiraid' },
        { name: '`+secur [on/off/max]`', value: 'Permet d\'afficher les paramètres de sécurité ou de les changer' },
        { name: '`+unwl <membre/role>`', value: 'Permet d\'enlever un utilisateur de la whitelist' },
        { name: '`+wl [membre/role/clear]`', value: 'Permet d\'afficher la whitelist d\'un serveur' }
      );
  }

  if (category === 'botcontrol') {
    return embed
      .setTitle('Bot Control')
      .setDescription('Les paramètres mis entre `<>` sont obligatoires, contrairement aux paramètres mis entre `[]` qui sont facultatifs. Si tu as besoin d\'aide, utilise: `+help <commande>`.')
      .addFields(
        { name: '`+bl <membre/clear>`', value: 'Permet de gérer la blacklist' },
        { name: '`+blinfo <ID>`', value: 'Affiche toutes les informations concernant la blacklist d\'un membre' },
        { name: '`+bl-logs`', value: 'Permet de consulté les logs de la blacklist' },
        { name: '`+compet <texte>`', value: 'Permet de changer l\'activité du bot en : participant à : <texte>' },
        { name: '`+custom <texte>`', value: 'Permet de changer l\'activité du bot en : <texte>' },
        { name: '`+dnd`', value: 'Permet de changer la présence du bot en : ne pas déranger' },
        { name: '`+idle`', value: 'Permet de changer la présence du bot en : inactif' },
        { name: '`+invisible`', value: 'Permet de changer la présence du bot en : invisible' },
        { name: '`+invite <numéro du serverlist>`', value: 'Permet de créer une invitation sur un serveur' },
        { name: '`+leave [numéro du serverlist]`', value: 'Permet de faire quitter le bot d\'un serveur' },
        { name: '`+listen <texte>`', value: 'Permet de changer l\'activité du bot en : écoute : <texte>' },
        { name: '`+mainprefix <prefix>`', value: 'Permet de changer le prefix principal du bot' },
        { name: '`+mp <membre> <message>`', value: 'Permet d\'envoyer un message privé à une personne via le bot' },
        { name: '`+online`', value: 'Permet de changer la présence du bot en : en ligne' },
        { name: '`+playto <texte>`', value: 'Permet de changer l\'activité du bot en : joue à <texte>' },
        { name: '`+remove-activity`', value: 'Permet de supprimer l\'activité du bot' },
        { name: '`+revive <membre>`', value: 'Permet d\'unbl et d\'unban un membre de tous les serveurs contenant le bot' },
        { name: '`+say <message>`', value: 'Permet d\'envoyer un message via le bot' },
        { name: '`+serverlist`', value: 'Permet d\'afficher la liste des serveurs du bot' },
        { name: '`+set <pic/banner/name/twitch>`', value: 'Permet de changé l\'avatar, la bannière, le nom ou l\'URL Twitch du bot' },
        { name: '`+stream <texte>`', value: 'Permet de changer l\'activité du bot en : streame <texte>' },
        { name: '`+theme <couleur>`', value: 'Permet de changer la couleur des embeds' },
        { name: '`+unbl <membre>`', value: 'Permet d\'enlever un utilisateur de la blacklist' },
        { name: '`+watch <texte>`', value: 'Permet de changer l\'activité du bot en : regarde <texte>' }
      );
  }

  if (category === 'proprietaire') {
    return embed
      .setTitle('Propriétaire')
      .setDescription('Les paramètres mis entre `<>` sont obligatoires, contrairement aux paramètres mis entre `[]` qui sont facultatifs. Si tu as besoin d\'aide, utilise: `+help <commande>`.')
      .addFields(
        { name: '`+buyer [membre]`', value: 'Permet de lister les buyers du bot ou d\'ajouter un buyer au bot' },
        { name: '`+change <commande> <on/off>`', value: 'Permet de désactiver ou d\'activer une commande' },
        { name: '`+listoff`', value: 'Permet de visionner le liste des commandes désactivées du bot' },
        { name: '`+lockjeton`', value: 'Permet de gérer la configuration du lockjeton' },
        { name: '`+unbuyer <membre>`', value: 'Permet de supprimer un buyer au bot' }
      );
  }

  if (category === 'utilitaire') {
    return embed
      .setTitle('Utilitaire')
      .setDescription('Les paramètres mis entre `<>` sont obligatoires, contrairement aux paramètres mis entre `[]` qui sont facultatifs. Si tu as besoin d\'aide, utilise: `+help <commande>`.')
      .addFields(
        { name: '`+banner [membre]`', value: 'Permet de visionner votre bannière ou celle d\'un utilisateur' },
        { name: '`+boosters`', value: 'Permet de visionner la liste des boosters' },
        { name: '`+calculatrice`', value: 'Affiche une calculatrice' },
        { name: '`+changelog`', value: 'Permet de voir les différents changelogs' },
        { name: '`+clearprevname`', value: 'Permet de supprimer vos anciens pseudo' },
        { name: '`+help`', value: 'Permet de visionner la liste des commandes du bot' },
        { name: '`+helpall`', value: 'Permet de visionner la liste des commandes triées par permission' },
        { name: '`+loading <durée>`', value: 'Permet d\'afficher une barre de chargement sur une période de temps spécifiée' },
        { name: '`+lrm <role>`', value: 'Permet de voir les membres d\'un rôle' },
        { name: '`+mybots`', value: 'Permet de voir vos bots et leur datent d\'expirations' },
        { name: '`+pic <membre>`', value: 'Permet de voir l\'avatar d\'un membre' },
        { name: '`+prevname [membre]`', value: 'Permet de lister les anciens pseudos d\'un membre' },
        { name: '`+serverinfo`', value: 'Permet d\'obtenir des informations sur le serveur' },
        { name: '`+speed`', value: 'Permet de voir la latence du bot' },
        { name: '`+stats`', value: 'Permet de voir les statistiques du serveur' },
        { name: '`+support`', value: 'Permet d\'obtenir le lien d\'invitation du serveur de support' },
        { name: '`+lookup [membre]`', value: 'Permet d\'obtenir des informations sur un utilisateur' },
        { name: '`+vc`', value: 'Permet de voir les statistiques vocal du serveur' },
        { name: '`+wiki <mot-clé>`', value: 'Permet de faire une recherche wikipédia depuis votre serveur' }
      );
  }

  if (category === 'invitestracker') {
    return embed
      .setTitle('Invites Tracker')
      .setDescription('Les paramètres mis entre `<>` sont obligatoires, contrairement aux paramètres mis entre `[]` qui sont facultatifs. Si tu as besoin d\'aide, utilise: `+help <commande>`.')
      .addFields(
        { name: '`+joinrole <add/remove> <rôle>`', value: 'Permet de gérer les joinroles' },
        { name: '`+ghostjoin <add/remove/list> [salon]`', value: 'Permet de configurer le ghostjoin' },
        { name: '`+givebonus <nombre> [membre]`', value: 'Permet d\'ajouter des invitations à un membre' },
        { name: '`+invites [membre]`', value: 'Permet de voir les invitations d\'un membre' },
        { name: '`+join-embed <on/off>`', value: 'Permet d\'activer/désactiver les embeds de joins' },
        { name: '`+join-embed reset`', value: 'Permet de réinstaller l\'embed de join' },
        { name: '`+join-embed test`', value: 'Permet de tester l\'embed de join comme si quelqu\'un venait de rejoindre le serveur' },
        { name: '`+join-embed set`', value: 'Permet de créer un embed pour les messages de joins' },
        { name: '`+joinchannel <salon/del>`', value: 'Permet de configurer le channel de join' },
        { name: '`+joindm <set/del> [texte]`', value: 'Permet de configurer le join dm' },
        { name: '`+joinmessage <default/vanity/unknown> [texte]`', value: 'Permet de configurer le message de join' },
        { name: '`+welcome [embed] <salon>`', value: 'Permet d\'envoyer un message de bienvenue en texte ou en embed' },
        { name: '`+joinsettings`', value: 'Permet de gérer les paramètres de join du serveur' },
        { name: '`+leaderboard`', value: 'Permet de voir le leaderboard' },
        { name: '`+leave-embed <on/off>`', value: 'Permet d\'activer/désactiver les embeds de leaves' },
        { name: '`+leave-embed reset`', value: 'Permet de réinstaller l\'embed de leave' },
        { name: '`+leave-embed test`', value: 'Permet de tester l\'embed de leave comme si quelqu\'un venait de quitté le serveur' },
        { name: '`+leave-embed set`', value: 'Permet de créer un embed pour les messages de leaves' },
        { name: '`+leavechannel <salon/del>`', value: 'Permet de configurer le channel de leave' },
        { name: '`+leavemessage <default/vanity/unknown> [texte]`', value: 'Permet de configurer le message de leave' },
        { name: '`+delbonus <nombre> <membre>`', value: 'Permet de retirer des invitations bonus à un membre' },
        { name: '`+resetinvite <membre/all>`', value: 'Permet de réinitialiser les invitations d\'un membre ou de tout le serveur' },
        { name: '`+rewardrole`', value: 'Permet de lister les reward roles' },
        { name: '`+rrcreate <role> <nombre d\'invitations>`', value: 'Permet de créer un reward role' },
        { name: '`+rredit <role> <nombre d\'invitations>`', value: 'Permet de modifier un reward role' },
        { name: '`+rrdelete <role>`', value: 'Permet de supprimer un reward role' }
      );
  }

  if (category === 'leveling') {
    return embed
      .setTitle('Leveling')
      .setDescription('Les paramètres mis entre `<>` sont obligatoires, contrairement aux paramètres mis entre `[]` qui sont facultatifs. Si tu as besoin d\'aide, utilise: `+help <commande>`.')
      .addFields(
        { name: '`+leaderboard level`', value: 'Permet d\'afficher le classement des membres ayant les plus hauts level' },
        { name: '`+levelcard`', value: 'Permet de modifier la levelcard' },
        { name: '`+levelboard [niveau]`', value: 'Permet d\'afficher les membres ayant atteint un certain niveau.' },
        { name: '`+levelconfig reset`', value: 'Permet de remettre à 0 la configuration du système de level' },
        { name: '`+levelconfig`', value: 'Permet de modifier la configuration du système de level' },
        { name: '`+levelinfo <level>`', value: 'Permet de voir les détails pour atteindre un certain niveau' },
        { name: '`+leveling <on/off>`', value: 'Permet d\'activer ou de désactiver le système de leveling' },
        { name: '`+level [membre]`', value: 'Permet de montrer le niveau d\'un membre' },
        { name: '`+ratelevel del <numero>`', value: 'Permet de supprimer un salon dont le rate d\'XP a été modifiés' },
        { name: '`+ratelevel message <rate> [salon]`', value: 'Permet de changer la quantité d\'XP gagnée par message dans un salon' },
        { name: '`+ratelevel voc <rate> [salon]`', value: 'Permet de changer la quantité d\'XP gagnée en vocal dans un salon' },
        { name: '`+ratelevel`', value: 'Permet d\'afficher la liste des salons dont les rates d\'XP ont été modifiés' },
        { name: '`+rolelevel add <role> <niveau>`', value: 'Permet de d\'ajouter un rôle level' },
        { name: '`+rolelevel cumul <on/off>`', value: 'Permet de définir si les rôles level se cumulent' },
        { name: '`+rolelevel del <num/role>`', value: 'Permet de d\'effacer un rôle level' },
        { name: '`+rolelevel`', value: 'Permet d\'afficher la liste des rôles level' },
        { name: '`+xp remove <nombre> <membre>`', value: 'Permet de retirer de l\'XP a un membre' },
        { name: '`+xp resetall`', value: 'Permet de remettre à zéro l\'XP de tous les membres' },
        { name: '`+xp reset <membre>`', value: 'Permet de remettre à zéro l\'XP d\'un membre' },
        { name: '`+xp add <nombre> <membre>`', value: 'Permet d\'ajouter de l\'XP a un membre' }
      );
  }

  if (category === 'jeux') {
    return embed
      .setTitle('Jeux')
      .setDescription('Les paramètres mis entre `<>` sont obligatoires, contrairement aux paramètres mis entre `[]` qui sont facultatifs. Si tu as besoin d\'aide, utilise: `+help <commande>`.')
      .addFields(
        { name: '`+fight <membre>`', value: 'Lance un fight' },
        { name: '`+morpion <membre>`', value: 'Lance une partie de morpion' },
        { name: '`+p4 <membre>`', value: 'Lance une partie de puisance 4' },
        { name: '`+pendu <nature/sport/camping/fruit/discord/hiver/pokemon/hard>`', value: 'Lance une partie de pendu' },
        { name: '`+pierre [membre]`', value: 'Lance une partie de pierre/papier/ciseau' },
        { name: '`+snake`', value: 'Lance une partie de snake' }
      );
  }

  return embed
    .setTitle('📘 • Menu Help')
    .setDescription('Sélectionne une catégorie dans le menu ci-dessous.')
    .addFields(
      { name: '👮 • Modération', value: 'Toutes les commandes de modération.', inline: false },
      { name: '🔧 • Modération Settings', value: 'Réglages de modération.', inline: false },
      { name: '📜 • Logs', value: 'Configuration des logs.', inline: false },
      { name: '⚙️ • Server Config', value: 'Configuration du serveur.', inline: false },
      { name: '🗂️ • Server Gestion', value: 'Gestion tickets et outils.', inline: false },
      { name: '🛡️ • Antiraid', value: 'Commandes anti-raid.', inline: false },
      { name: '🤖 • Bot Control', value: 'Contrôle du bot.', inline: false },
      { name: '👑 • Propriétaire', value: 'Commandes réservées au propriétaire.', inline: false },
      { name: '🔨 • Utilitaire', value: 'Outils utilitaires.', inline: false },
      { name: '✉️ • Invites Tracker', value: 'Suivi des invitations.', inline: false },
      { name: '📈 • Leveling', value: 'Système de niveaux.', inline: false },
      { name: '🎮 • Jeux', value: 'Commandes de jeux.', inline: false }
    );
}

export function getHelpMenu(selected = 'moderation') {
  return new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId('help_menu')
      .setPlaceholder('Sélectionnez une catégorie')
      .addOptions([
        {
          label: 'Modération',
          value: 'moderation',
          description: 'Voir les commandes de modération',
          emoji: '👮',
          default: selected === 'moderation'
        },
        {
          label: 'Modération Settings',
          value: 'modsettings',
          description: 'Voir les réglages de modération',
          emoji: '🔧',
          default: selected === 'modsettings'
        },
        {
          label: 'Logs',
          value: 'logs',
          description: 'Voir les commandes de logs',
          emoji: '📜',
          default: selected === 'logs'
        },
        {
          label: 'Server Config',
          value: 'serverconfig',
          description: 'Voir la configuration du serveur',
          emoji: '⚙️',
          default: selected === 'serverconfig'
        },
        {
          label: 'Server Gestion',
          value: 'servergestion',
          description: 'Voir la gestion du serveur',
          emoji: '🗂️',
          default: selected === 'servergestion'
        },
        {
          label: 'Antiraid',
          value: 'antiraid',
          description: 'Voir les commandes anti-raid',
          emoji: '🛡️',
          default: selected === 'antiraid'
        },
        {
          label: 'Bot Control',
          value: 'botcontrol',
          description: 'Voir les commandes de contrôle du bot',
          emoji: '🤖',
          default: selected === 'botcontrol'
        },
        {
          label: 'Propriétaire',
          value: 'proprietaire',
          description: 'Commandes réservées au propriétaire',
          emoji: '👑',
          default: selected === 'proprietaire'
        },
        {
          label: 'Utilitaire',
          value: 'utilitaire',
          description: 'Voir les outils utilitaires',
          emoji: '🔨',
          default: selected === 'utilitaire'
        },
        {
          label: 'Invites Tracker',
          value: 'invitestracker',
          description: 'Voir le suivi des invitations',
          emoji: '✉️',
          default: selected === 'invitestracker'
        },
        {
          label: 'Leveling',
          value: 'leveling',
          description: 'Voir les commandes de leveling',
          emoji: '📈',
          default: selected === 'leveling'
        },
        {
          label: 'Jeux',
          value: 'jeux',
          description: 'Voir les commandes de jeux',
          emoji: '🎮',
          default: selected === 'jeux'
        }
      ])
  );
}

export default {
  name: 'help',
  async execute(message) {
    await message.channel.send({
      embeds: [getHelpEmbed('moderation')],
      components: [getHelpMenu('moderation')]
    });
  }
};
