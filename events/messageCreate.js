import { EmbedBuilder } from 'discord.js';
import { hasValidLicense } from '../managelicense/database.js';
import { getGuildConfig, saveGuildConfig, getTicket } from '../utils/store.js';
import { addXp, getXpNeeded, getUserData } from '../utils/leveling.js';

const xpCooldown = new Map();

const ADMIN_IDS = ['1400111418358894646', '1493687984862789642', '1332072417878737062'];
const spamMap = new Map();

// Commandes réservées uniquement aux buyers globaux
const BUYER_ONLY_COMMANDS = ['owner', 'unowner'];

// Commandes accessibles sans WL (owner du serveur + managers + buyers)
const MANAGER_COMMANDS = ['wl', 'unwl', 'addbuy', 'delbuy', 'wllist'];

// Commandes publiques (tout le monde peut les utiliser)
const PUBLIC_COMMANDS = ['close', 'wiki', 'stats', 'serverinfo', 'speed', 'pic', 'banner', 'boosters', 'calculatrice', 'changelog', 'prevname', 'clearprevname', 'lookup', 'vc', 'invites', 'leaderboard', 'level', 'levelinfo', 'levelboard', 'pierre', 'fight', 'morpion', 'p4', 'pendu', 'snake', 'support'];

// Envoie un message de refus, éphémère si hideReply est activé
async function denyReply(message, cfg) {
  const embed = new EmbedBuilder().setColor(0xFF0000)
    .setDescription(`${message.author}, vous n'avez pas la permission d'exécuter cette commande !`);
  if (cfg?.hideReply) {
    const msg = await message.channel.send({ embeds: [embed] });
    setTimeout(() => msg.delete().catch(() => {}), 5000);
    await message.delete().catch(() => {});
  } else {
    await message.channel.send({ embeds: [embed] });
  }
}

export default {
  name: 'messageCreate',
  async execute(message, client) {
    // 📩 MODMAIL — DM entrant
    if (!message.guild && !message.author.bot) {
      // Cherche un serveur avec modmail activé où l'user est membre
      for (const guild of client.guilds.cache.values()) {
        const cfg = getGuildConfig(guild.id);
        if (!cfg.modmail?.enabled || !cfg.modmail?.channelId) continue;

        const member = await guild.members.fetch(message.author.id).catch(() => null);
        if (!member) continue;

        const modmailChannel = guild.channels.cache.get(cfg.modmail.channelId);
        if (!modmailChannel) continue;

        if (!cfg.modmail.openThreads) cfg.modmail.openThreads = {};
        let threadId = cfg.modmail.openThreads[message.author.id];
        let thread = threadId ? modmailChannel.threads?.cache.get(threadId) : null;

        // Crée un nouveau fil si pas encore ouvert
        if (!thread) {
          thread = await modmailChannel.threads.create({
            name: `📩 ${message.author.username} (${message.author.id})`,
            autoArchiveDuration: 1440,
            reason: `Modmail de ${message.author.tag}`
          }).catch(() => null);
          if (!thread) continue;

          cfg.modmail.openThreads[message.author.id] = thread.id;
          saveGuildConfig(guild.id, cfg);

          const staffMention = cfg.modmail.staffRoleId ? `<@&${cfg.modmail.staffRoleId}>` : '';
          await thread.send({
            content: staffMention || undefined,
            embeds: [new EmbedBuilder().setColor(0x2B5CFF)
              .setTitle('📩 Nouveau Modmail')
              .setDescription(`**Utilisateur :** ${message.author.tag} (<@${message.author.id}>)\n**ID :** \`${message.author.id}\``)
              .setThumbnail(message.author.displayAvatarURL())
              .setTimestamp()]
          });

          await message.author.send({ embeds: [
            new EmbedBuilder().setColor(0x2B5CFF)
              .setDescription(`✅ Ton message a été transmis au staff de **${guild.name}**. Ils te répondront ici.`)
          ]}).catch(() => {});
        }

        // Transfère le message dans le fil
        await thread.send({ embeds: [
          new EmbedBuilder().setColor(0x5865F2)
            .setAuthor({ name: message.author.tag, iconURL: message.author.displayAvatarURL() })
            .setDescription(message.content || '*[Pas de texte]*')
            .setTimestamp()
        ]});

        // Transfère les pièces jointes
        if (message.attachments.size > 0) {
          const urls = message.attachments.map(a => a.url).join('\n');
          await thread.send(`📎 Pièces jointes :\n${urls}`);
        }
        break;
      }
      return;
    }

    // 📩 MODMAIL — réponse staff dans un fil → renvoie en DM
    if (message.guild && !message.author.bot && message.channel.isThread?.()) {
      const cfg = getGuildConfig(message.guild.id);
      if (cfg.modmail?.enabled && cfg.modmail?.openThreads) {
        const userId = Object.keys(cfg.modmail.openThreads).find(
          id => cfg.modmail.openThreads[id] === message.channel.id
        );
        const threadPrefix = cfg.prefix || client.prefix;
        if (userId && !message.content.startsWith(threadPrefix)) {
          const user = await client.users.fetch(userId).catch(() => null);
          if (user) {
            await user.send({ embeds: [
              new EmbedBuilder().setColor(0x57F287)
                .setAuthor({ name: `Staff de ${message.guild.name}`, iconURL: message.guild.iconURL() })
                .setDescription(message.content || '*[Pas de texte]*')
                .setTimestamp()
            ]}).catch(() => {});
            await message.react('✅').catch(() => {});
          }
        }
      }
    }

    if (!message.guild || message.author.bot) return;

    // 🎫 COMMANDES TICKET VIA MENTION BOT (@Bot staff / @Bot revient)
    const guildCfgForPrefix = getGuildConfig(message.guild.id);
    const guildPrefix = guildCfgForPrefix.prefix ?? client.prefix;
    const botMention = new RegExp(`^<@!?${client.user.id}>\\s*(staff|revient)`, 'i');
    const ticketMatch = message.content.match(botMention);
    if (ticketMatch) {
      const cmd = ticketMatch[1].toLowerCase();
      const ticket = getTicket(message.guild.id, message.channel.id);
      if (ticket) {
        if (cmd === 'staff') {
          const cfg = getGuildConfig(message.guild.id);
          const staffMention = cfg.ticket.staffRoleId ? `<@&${cfg.ticket.staffRoleId}>` : '@Staff';
          return message.channel.send({ embeds: [
            new EmbedBuilder().setColor(0xFF9900)
              .setDescription(`📢 ${staffMention} — ${message.author} demande l'attention du staff dans ce ticket.`)
          ]});
        }
        if (cmd === 'revient') {
          return message.channel.send({ embeds: [
            new EmbedBuilder().setColor(0x2B5CFF)
              .setDescription(`✅ Je reprends la gestion de ce ticket. Comment puis-je vous aider, ${message.author} ?`)
          ]});
        }
      }
      return;
    }

    // 🚫 ANTI-PING OWNER
    if (message.guild && !message.author.bot) {
      const cfg = getGuildConfig(message.guild.id);
      
      if (cfg.antipingowner?.enabled && cfg.antipingowner?.userId) {
        // Vérifie si le message mentionne l'utilisateur protégé
        if (message.mentions.users.has(cfg.antipingowner.userId)) {
          // Ne supprime pas si c'est l'owner lui-même ou un buyer/admin
          const isBuyer = global.buyers?.includes(message.author.id);
          const isAdmin = message.member?.permissions?.has('Administrator');
          const isProtectedUser = message.author.id === cfg.antipingowner.userId;
          
          if (!isBuyer && !isAdmin && !isProtectedUser) {
            // Initialise le tracker de pings
            if (!global.antipingTracker) global.antipingTracker = {};
            const guildTracker = global.antipingTracker[message.guild.id] || {};
            const userKey = message.author.id;
            
            // Récupère le compteur de pings (réinitialise après 1 heure)
            const now = Date.now();
            const userData = guildTracker[userKey] || { count: 0, lastPing: 0 };
            
            // Réinitialise si plus d'1 heure s'est écoulée
            if (now - userData.lastPing > 3600000) {
              userData.count = 0;
            }
            
            userData.count++;
            userData.lastPing = now;
            guildTracker[userKey] = userData;
            global.antipingTracker[message.guild.id] = guildTracker;
            
            // Supprime le message
            await message.delete().catch(() => {});
            
            // Si c'est le 2ème ping ou plus → mute 1h
            if (userData.count >= 2) {
              try {
                await message.member.timeout(3600000, 'Anti-ping owner : 2 pings détectés');
                
                const muteMsg = await message.channel.send({
                  content: `${message.author}`,
                  embeds: [
                    new EmbedBuilder().setColor(0xFF0000)
                      .setTitle('🔇 Mute Automatique')
                      .setDescription('Tu as été **mute pendant 1 heure** pour avoir ping le fondateur **2 fois** !')
                      .addFields({ name: '⏰ Durée', value: '1 heure', inline: true })
                      .setFooter({ text: '© SupremeBots' })
                      .setTimestamp()
                  ]
                });
                
                // Réinitialise le compteur après le mute
                userData.count = 0;
                guildTracker[userKey] = userData;
                
                // Supprime le message après 15 secondes
                setTimeout(() => {
                  muteMsg.delete().catch(() => {});
                }, 15000);
              } catch (err) {
                console.error('[ANTI-PING OWNER] Erreur mute:', err);
              }
            } else {
              // Premier ping → avertissement
              const warningMessage = cfg.antipingowner.customMessage || 'Tu oses ping le fondateur ? Tu veux une baffe ? 👊';
              
              const warningMsg = await message.channel.send({
                content: `${message.author}`,
                embeds: [
                  new EmbedBuilder().setColor(0xFF9900)
                    .setTitle('⚠️ Ping Interdit')
                    .setDescription(`${warningMessage}\n\n**Attention :** Au prochain ping, tu seras mute pendant 1 heure !`)
                    .setFooter({ text: `© SupremeBots • Ping ${userData.count}/2` })
                    .setTimestamp()
                ]
              });
              
              // Supprime le message d'avertissement après 15 secondes
              setTimeout(() => {
                warningMsg.delete().catch(() => {});
              }, 15000);
            }
            
            return;
          }
        }
      }
    }

    // 🔗 ANTILINK + 🚫 ANTISPAM
    if (!message.content.startsWith(guildPrefix)) {
      const cfg = getGuildConfig(message.guild.id);

      // 📈 XP Leveling
      if (cfg.leveling?.enabled !== false) {
        const isIgnoredChannel = cfg.leveling?.ignoredChannels?.includes(message.channel.id);
        const isIgnoredRole = cfg.leveling?.ignoredRoles?.some(id => message.member.roles.cache.has(id));
        if (!isIgnoredChannel && !isIgnoredRole) {
          const cooldownKey = `${message.guild.id}_${message.author.id}`;
          const now = Date.now();
          if (!xpCooldown.has(cooldownKey) || now - xpCooldown.get(cooldownKey) > 5000) {
            xpCooldown.set(cooldownKey, now);
            const multiplier = cfg.leveling?.multiplier || 1;
            const xpGain = Math.floor((Math.random() * 10 + 10) * multiplier);
            const result = addXp(message.guild.id, message.author.id, xpGain);
            if (result.leveledUp) {
              const ch = cfg.leveling?.channelId
                ? message.guild.channels.cache.get(cfg.leveling.channelId)
                : message.channel;
              if (ch) await ch.send({ content: `<@${message.author.id}>`, embeds: [
                new EmbedBuilder().setColor(0x57F287)
                  .setTitle('🎉 Level Up !')
                  .setDescription(`Félicitations <@${message.author.id}> ! Tu viens de passer au niveau **${result.level}** !`)
                  .setThumbnail(message.author.displayAvatarURL())
                  .setTimestamp()
              ]}).catch(() => {});

              // Attribution des rôles level
              if (cfg.roleLevels?.length) {
                const member = message.member;
                const earned = cfg.roleLevels.filter(r => r.level <= result.level);
                if (cfg.roleLevelCumul) {
                  for (const r of earned) await member.roles.add(r.roleId).catch(() => {});
                } else {
                  const exact = cfg.roleLevels.find(r => r.level === result.level);
                  if (exact) {
                    const others = cfg.roleLevels.filter(r => r.roleId !== exact.roleId);
                    for (const r of others) await member.roles.remove(r.roleId).catch(() => {});
                    await member.roles.add(exact.roleId).catch(() => {});
                  }
                }
              }
            }
          }
        }
      }

      // 📢 AUTOPUBLISH
      if (cfg.autopublish?.includes(message.channel.id)) {
        message.crosspost().catch(() => {});
      }

      // 💬 AUTOREACT
      if (cfg.autoreacts?.length) {
        const reacts = cfg.autoreacts.filter(r => r.channelId === message.channel.id);
        for (const r of reacts) {
          message.react(r.emoji).catch(() => {});
        }
      }

      const isExempt =
        message.member?.permissions.has('Administrator') ||
        message.member?.permissions.has('ManageMessages');

      // ANTIEVERYONE
      if (cfg.antieveryone?.enabled && !isExempt) {
        const hasEveryone = message.content.includes('@everyone') || message.content.includes('@here');
        if (hasEveryone) {
          await message.delete().catch(() => {});

          if (cfg.antieveryone.type === 'renew') {
            // Recrée le salon
            const ch = message.channel;
            const data = {
              name: ch.name, type: ch.type, topic: ch.topic || null,
              nsfw: ch.nsfw || false, rateLimitPerUser: ch.rateLimitPerUser || 0,
              parent: ch.parentId || null, position: ch.position,
              permissionOverwrites: ch.permissionOverwrites.cache.map(o => ({
                id: o.id, type: o.type, allow: o.allow.toArray(), deny: o.deny.toArray()
              }))
            };
            await ch.delete('Antieveryone renew').catch(() => {});
            const newCh = await message.guild.channels.create({ ...data, reason: 'Antieveryone renew' }).catch(() => null);
            if (newCh) await newCh.setPosition(data.position).catch(() => {});
          } else {
            const warn = await message.channel.send({ embeds: [
              new EmbedBuilder().setColor(0xFF0000)
                .setDescription(`🚫 ${message.author} Les mentions @everyone/@here ne sont pas autorisées.`)
            ]});
            setTimeout(() => warn.delete().catch(() => {}), 5000);
          }

          // Tracker pour punition si répété
          if (!global.auditTracker) global.auditTracker = {};
          if (!global.auditTracker[message.guild.id]) global.auditTracker[message.guild.id] = {};
          if (!global.auditTracker[message.guild.id][message.author.id]) global.auditTracker[message.guild.id][message.author.id] = {};
          if (!global.auditTracker[message.guild.id][message.author.id].everyone) global.auditTracker[message.guild.id][message.author.id].everyone = [];

          const now = Date.now();
          const duration = (cfg.antieveryone.duration || 10) * 1000;
          global.auditTracker[message.guild.id][message.author.id].everyone.push(now);
          global.auditTracker[message.guild.id][message.author.id].everyone = global.auditTracker[message.guild.id][message.author.id].everyone.filter(t => now - t <= duration);

          if (global.auditTracker[message.guild.id][message.author.id].everyone.length >= (cfg.antieveryone.max || 3)) {
            global.auditTracker[message.guild.id][message.author.id].everyone = [];
            const member = message.member;
            if (member && member.id !== message.guild.ownerId) {
              const roles = member.roles.cache.filter(r => r.id !== message.guild.roles.everyone.id);
              for (const [, role] of roles) await member.roles.remove(role).catch(() => {});
              await member.kick('Antieveryone — limite dépassée').catch(() => {});
            }
          }
          return;
        }
      }

      // ANTILINK
      if (cfg.antilink?.enabled && !isExempt && !cfg.antilink.ignoredChannels?.includes(message.channel.id)) {
        const inviteRegex = /discord\.gg\/\S+/i;
        const linkRegex = /https?:\/\/\S+|www\.\S+|\S+\.\S{2,}\/\S*/i;
        const type = cfg.antilink.type || 'all';
        const hasInvite = inviteRegex.test(message.content);
        const hasLink = linkRegex.test(message.content);
        const shouldDelete = type === 'invites' ? hasInvite : hasLink;

        if (shouldDelete) {
          await message.delete().catch(() => {});
          const warn = await message.channel.send({ embeds: [
            new EmbedBuilder().setColor(0xFF0000)
              .setDescription(`🔗 ${message.author} Les liens ne sont pas autorisés ici.`)
          ]});
          setTimeout(() => warn.delete().catch(() => {}), 5000);
          if (cfg.antilink.sanctionEnabled) await message.member.timeout(60000, 'Antilink').catch(() => {});
          return;
        }
      }

      // ANTISPAM
      if (cfg.antispam?.enabled && !isExempt) {
        const key = `${message.guild.id}-${message.author.id}`;
        if (!spamMap.has(key)) spamMap.set(key, []);
        const timestamps = spamMap.get(key);
        const now = Date.now();
        const interval = cfg.antispam.interval || 5000;
        const max = cfg.antispam.max || 5;

        // Nettoie les anciens timestamps
        const recent = timestamps.filter(t => now - t < interval);
        recent.push(now);
        spamMap.set(key, recent);

        if (recent.length >= max) {
          await message.delete().catch(() => {});
          spamMap.set(key, []);
          const warn = await message.channel.send({ embeds: [
            new EmbedBuilder().setColor(0xFF0000)
              .setDescription(`🚫 ${message.author} Tu envoies des messages trop rapidement.`)
          ]});
          setTimeout(() => warn.delete().catch(() => {}), 5000);
          if (cfg.antispam.sanctionEnabled) await message.member.timeout(60000, 'Antispam').catch(() => {});
          return;
        }
      }

      // 🔒 LOCKJETON — vérifie si le salon est verrouillé
      if (cfg.lockjeton?.enabled && cfg.lockjeton.lockedChannels?.includes(message.channel.id)) {
        const isAllowedRole = cfg.lockjeton.allowedRoles?.some(id => message.member.roles.cache.has(id));
        const isAllowedUser = cfg.lockjeton.allowedUsers?.includes(message.author.id);
        const isOwner = message.author.id === message.guild.ownerId;
        const isManager = cfg.managers?.includes(message.author.id);
        if (!isAllowedRole && !isAllowedUser && !isOwner && !isManager) {
          const warn = await message.channel.send({ embeds: [
            new EmbedBuilder().setColor(0xFF0000).setDescription(`🔒 ${cfg.lockjeton.message || 'Ce salon est verrouillé par jeton.'}`)
          ]});
          await message.delete().catch(() => {});
          setTimeout(() => warn.delete().catch(() => {}), 5000);
          return;
        }
      }
    }

    if (!message.content.startsWith(guildPrefix)) return;

    const args = message.content.slice(guildPrefix.length).trim().split(/\s+/);
    const commandName = (args.shift() || '').toLowerCase();
    const command = client.commands.get(commandName);
    if (!command) return;

    // Vérifie si la commande est désactivée
    const guildCfgForCmd = getGuildConfig(message.guild.id);
    if (guildCfgForCmd.disabledCmds?.includes(commandName)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription(`❌ La commande \`+${commandName}\` est désactivée sur ce serveur.`)
      ]});
    }

    // ✅ Bot admins → bypass total
    const isAdminBot = ADMIN_IDS.includes(message.author.id);
    if (isAdminBot) {
      try { await command.execute(message, args, client); } catch (err) {
        console.error(err);
        await message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Une erreur est survenue.')] });
      }
      return;
    }

    // Commandes publiques → tout le monde, sans vérif licence/WL
    if (PUBLIC_COMMANDS.includes(commandName)) {
      try { await command.execute(message, args, client); } catch (err) {
        console.error(err);
        await message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Une erreur est survenue.')] });
      }
      return;
    }

    // Vérifie licence
    const botId = client.user.id;
    const guildOwnerId = message.guild.ownerId;
    const licensed = hasValidLicense(guildOwnerId, botId);

    // Vérifie aussi si l'utilisateur est un buyer global
    const isBuyer = global.buyers?.some(b => b.id === message.author.id);
    
    // Vérifie si l'utilisateur est le propriétaire du serveur Discord
    const isGuildOwner = message.author.id === message.guild.ownerId;
    
    // Récupère la config pour vérifier les owners locaux
    const cfg = getGuildConfig(message.guild.id);
    const isLocalOwner = cfg.owners?.includes(message.author.id) || false;

    // Le propriétaire du serveur, les owners locaux et les buyers ont TOUJOURS accès (même sans licence)
    if (!licensed && !isBuyer && !isGuildOwner && !isLocalOwner) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setDescription(`${message.author}, vous n'avez pas la permission d'exécuter cette commande !`)
      ]});
    }

    const isManager = cfg.managers.includes(message.author.id);
    const isWL = cfg.wl.includes(message.author.id);

    // ⚙️ Override de permission via +change
    const customLevel = cfg.cmdPerms?.[commandName];
    if (customLevel) {
      let allowed = false;
      const permRoleId = cfg.permRoles?.[customLevel];
      const hasPermRole = permRoleId && message.member.roles.cache.has(permRoleId);
      if (customLevel === 'public') allowed = true;
      else if (customLevel === '5') allowed = hasPermRole || message.member.permissions.has('ManageMessages') || isGuildOwner || isLocalOwner || isManager;
      else if (customLevel === '4') allowed = hasPermRole || message.member.permissions.has('Administrator') || isGuildOwner || isLocalOwner;
      else if (customLevel === '3') allowed = hasPermRole || isGuildOwner || isLocalOwner || isManager || isWL;
      else if (customLevel === '2') allowed = hasPermRole || isGuildOwner || isLocalOwner || isManager;
      else if (customLevel === '1') allowed = hasPermRole || isGuildOwner || isLocalOwner;

      if (!allowed) {
        return denyReply(message, cfg);
      }
      try { await command.execute(message, args, client); } catch (err) {
        console.error(err);
        await message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Une erreur est survenue.')] });
      }
      return;
    }

    // Commandes réservées uniquement aux buyers globaux OU propriétaire du serveur
    if (BUYER_ONLY_COMMANDS.includes(commandName)) {
      if (!isBuyer && !isGuildOwner) {
        return denyReply(message, cfg);
      }
      try { await command.execute(message, args, client); } catch (err) {
        console.error(err);
        await message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Une erreur est survenue.')] });
      }
      return;
    }

    // Commandes de gestion WL → owner + local owners + managers + buyers
    if (MANAGER_COMMANDS.includes(commandName)) {
      if (!isGuildOwner && !isLocalOwner && !isManager && !isBuyer) {
        return denyReply(message, cfg);
      }
      try { await command.execute(message, args, client); } catch (err) {
        console.error(err);
        await message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Une erreur est survenue.')] });
      }
      return;
    }

    // Autres commandes → owner + local owners + managers + WL
    if (!isGuildOwner && !isLocalOwner && !isManager && !isWL) {
      return denyReply(message, cfg);
    }

    try {
      await command.execute(message, args, client);
    } catch (err) {
      console.error(err);
      await message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Une erreur est survenue.')] });
    }
  }
};

