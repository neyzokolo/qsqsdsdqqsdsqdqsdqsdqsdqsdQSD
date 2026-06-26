import { EmbedBuilder } from 'discord.js';
import { getGuildConfig, getRaidState, saveGuildConfig, saveRaidState } from '../utils/store.js';
import { sendLog } from '../utils/logger.js';

async function updateCounters(guild) {
  const cfg = getGuildConfig(guild.id);
  if (!cfg.counters?.length) return;
  await guild.members.fetch().catch(() => {});
  for (const counter of cfg.counters) {
    const ch = guild.channels.cache.get(counter.channelId);
    if (!ch) continue;
    let value;
    if (counter.type === 'members') value = guild.memberCount;
    else if (counter.type === 'humans') value = guild.members.cache.filter(m => !m.user.bot).size;
    else if (counter.type === 'bots') value = guild.members.cache.filter(m => m.user.bot).size;
    const labels = { members: '👥 Membres', humans: '👤 Humains', bots: '🤖 Bots' };
    await ch.setName(`${labels[counter.type]}: ${value}`).catch(() => {});
  }
}

function getOrdinalText(count) {
  if (count === 1) return '1re';
  return `${count}e`;
}

function getWelcomeInviteText(inviteType, inviterId) {
  if (inviteType === 'vanity') return 'le **lien d\'invitation personnalisé du serveur**';
  if (inviteType === 'default' && inviterId) return `<@${inviterId}>`;
  return '**une invitation inconnue**';
}

function buildWelcomeText(member, joinCount, inviteType, inviterId) {
  const createdAt = `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`;
  const inviteText = getWelcomeInviteText(inviteType, inviterId);

  return `**<@${member.id}>**, vient de nous rejoindre pour la **${getOrdinalText(joinCount)}** fois, son compte a été créé ${createdAt}. Il/Elle a été invité(e) par ${inviteText}. Nous sommes désormais **${member.guild.memberCount}** sur le serveur !`;
}

export default {
  name: 'guildMemberAdd',
  async execute(member) {
    const cfg = getGuildConfig(member.guild.id);

    // 🚫 BLACKLIST GLOBALE — ban immédiat si l'user est dans la blacklist globale
    try {
      const fs = await import('fs');
      const BLACKLIST_FILE = './data/blacklist.json';
      if (fs.default.existsSync(BLACKLIST_FILE)) {
        const globalBlacklist = JSON.parse(fs.default.readFileSync(BLACKLIST_FILE, 'utf8'));
        const isBlacklisted = globalBlacklist.find(b => b.userId === member.id);
        
        if (isBlacklisted) {
          await member.ban({ reason: `[BLACKLIST GLOBALE] ${isBlacklisted.reason || 'Aucune raison'}` }).catch(() => {});
          
          // Log dans le salon raid_logs
          const logChannelId = cfg.logs?.raid || cfg.logs?.mod;
          const logChannel = logChannelId ? member.guild.channels.cache.get(logChannelId) : null;
          if (logChannel) {
            await logChannel.send({
              embeds: [
                new EmbedBuilder().setColor(0xFF0000)
                  .setAuthor({ name: `${member.user.tag} (${member.id})`, iconURL: member.user.displayAvatarURL() })
                  .setTitle('🚫 Blacklist Globale')
                  .setDescription(`<@${member.id}> a rejoint alors qu'il était sur la **blacklist globale**, il a été **banni automatiquement**.`)
                  .addFields({ name: '📝 Raison', value: isBlacklisted.reason || 'Aucune raison', inline: false })
                  .setFooter({ text: '© SupremeBots' })
                  .setTimestamp()
              ]
            }).catch(() => {});
          }
          return;
        }
      }
    } catch (err) {
      console.error('[BLACKLIST] Erreur:', err);
    }

    // 🚫 Blacklist locale — ban immédiat si l'user est BL
    if (cfg.blacklist?.includes(member.id)) {
      await member.ban({ reason: 'Utilisateur blacklisté' }).catch(() => {});

      // Log dans le salon raid_logs
      const logChannelId = cfg.logs?.raid || cfg.logs?.mod;
      const logChannel = logChannelId ? member.guild.channels.cache.get(logChannelId) : null;
      if (logChannel) {
        const { EmbedBuilder: EB } = await import('discord.js');
        await logChannel.send({
          content: '@here',
          embeds: [
            new EB().setColor(0xFF0000)
              .setAuthor({ name: `${member.user.tag} (${member.id})`, iconURL: member.user.displayAvatarURL() })
              .setTitle('Blacklist')
              .setDescription(`<@${member.id}> à rejoint alors qu'il était blacklist, il a été **ban**`)
              .setFooter({ text: '© SupremeBots' })
              .setTimestamp()
          ]
        }).catch(() => {});
      }
      return;
    }

    // 🚫 Antijoin
    if (cfg.antijoin?.enabled) {
      if (!global.auditTracker) global.auditTracker = {};
      if (!global.auditTracker[member.guild.id]) global.auditTracker[member.guild.id] = {};
      if (!global.auditTracker[member.guild.id]._joins) global.auditTracker[member.guild.id]._joins = [];

      const now = Date.now();
      const duration = (cfg.antijoin.duration || 10) * 1000;
      global.auditTracker[member.guild.id]._joins.push(now);
      global.auditTracker[member.guild.id]._joins = global.auditTracker[member.guild.id]._joins.filter(t => now - t <= duration);

      if (global.auditTracker[member.guild.id]._joins.length >= (cfg.antijoin.max || 5)) {
        global.auditTracker[member.guild.id]._joins = [];
        await member.kick('Antijoin — trop de joins').catch(() => {});
        await sendLog(member.guild, 'raid', '🚨 Antijoin déclenché', `**${global.auditTracker[member.guild.id]?._joins?.length || cfg.antijoin.max} joins** en ${cfg.antijoin.duration}s\n**Dernier:** ${member.user.tag}`);
        return;
      }
    }

    // 👻 Ghostjoin — enregistre le timestamp de join
    if (cfg.ghostjoin?.enabled) {
      if (!global.ghostJoinTracker) global.ghostJoinTracker = {};
      global.ghostJoinTracker[`${member.guild.id}_${member.id}`] = Date.now();
    }

    // 📨 Invite tracker — détecte qui a invité le membre
    try {
      if (!global.inviteTracker) global.inviteTracker = {};
      if (!global.inviteTracker[member.guild.id]) global.inviteTracker[member.guild.id] = {};
      const newInvites = await member.guild.invites.fetch().catch(() => null);
      const cachedInvites = global.inviteCache?.[member.guild.id] || new Map();
      let inviteType = 'unknown';
      let inviterId = null;

      if (newInvites) {
        const usedInvite = newInvites.find(inv => {
          const cached = cachedInvites.get(inv.code);
          return cached !== undefined && inv.uses > cached;
        });
        if (usedInvite?.inviter) {
          inviterId = usedInvite.inviter.id;
          inviteType = 'default';
          if (!global.inviteTracker[member.guild.id][inviterId]) global.inviteTracker[member.guild.id][inviterId] = { regular: 0, left: 0, fake: 0 };
          global.inviteTracker[member.guild.id][inviterId].regular++;
          global.inviteTracker[member.guild.id][inviterId]._lastInvited = member.id;
        }
        // Vérifie vanity
        const vanityData = await member.guild.fetchVanityData().catch(() => null);
        if (vanityData && !usedInvite) inviteType = 'vanity';

        if (!global.inviteCache) global.inviteCache = {};
        global.inviteCache[member.guild.id] = new Map(newInvites.map(inv => [inv.code, inv.uses]));
      }

      if (cfg.welcome?.enabled && cfg.welcome?.channelId) {
        if (!cfg.welcome.joinCounts) cfg.welcome.joinCounts = {};
        cfg.welcome.joinCounts[member.id] = (cfg.welcome.joinCounts[member.id] || 0) + 1;
        const joinCount = cfg.welcome.joinCounts[member.id];
        saveGuildConfig(member.guild.id, cfg);
        const welcomeChannel = member.guild.channels.cache.get(cfg.welcome.channelId);
        if (welcomeChannel) {
          const welcomeText = buildWelcomeText(member, joinCount, inviteType, inviterId);
          if (cfg.welcome.mode === 'embed') {
            await welcomeChannel.send({
              embeds: [
                new EmbedBuilder()
                  .setColor(0x2B5CFF)
                  .setDescription(welcomeText)
              ]
            }).catch(() => {});
          } else {
            await welcomeChannel.send({ content: welcomeText }).catch(() => {});
          }
        }
      }

      // Envoie le joinmessage selon le type
      if (cfg.joinmessage?.[inviteType] && cfg.joinchannel?.channelId) {
        const ch = member.guild.channels.cache.get(cfg.joinchannel.channelId);
        if (ch) {
          const inviterMention = inviterId ? `<@${inviterId}>` : 'Inconnu';
          const invitesTotal = inviterId ? (global.inviteTracker[member.guild.id][inviterId]?.regular || 0) : 0;
          const msg = cfg.joinmessage[inviteType]
            .replace(/{user}/g, `<@${member.id}>`)
            .replace(/{username}/g, member.user.username)
            .replace(/{server}/g, member.guild.name)
            .replace(/{membercount}/g, `${member.guild.memberCount}`)
            .replace(/{inviter}/g, inviterMention)
            .replace(/{invites}/g, `${invitesTotal}`);
          await ch.send({ content: msg }).catch(() => {});
        }
      }
    } catch {}
    // 📥 Join embed
    if (cfg.joinEmbed?.enabled && cfg.joinEmbed?.channelId) {
      const ch = member.guild.channels.cache.get(cfg.joinEmbed.channelId);
      if (ch) {
        const createdAt = `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`;
        const inviterData = global.inviteTracker?.[member.guild.id];
        const inviterEntry = inviterData ? Object.entries(inviterData).find(([, v]) => v._lastInvited === member.id) : null;
        const inviterUsername = inviterEntry ? `<@${inviterEntry[0]}>` : 'Inconnu';
        const invitesTotal = inviterEntry ? (inviterEntry[1].regular || 0) : 0;

        const replace = (str) => str
          ?.replace(/{user\.mention}/g, `<@${member.id}>`)
          ?.replace(/{user}/g, `<@${member.id}>`)
          ?.replace(/{username}/g, member.user.username)
          ?.replace(/{user\.username}/g, member.user.username)
          ?.replace(/{user\.joinTimes}/g, '1')
          ?.replace(/{user\.createdAt}/g, createdAt)
          ?.replace(/{inviter\.username}/g, inviterUsername)
          ?.replace(/{invites\.total}/g, `${invitesTotal}`)
          ?.replace(/{guild\.memberCount}/g, `${member.guild.memberCount}`)
          ?.replace(/{server}/g, member.guild.name)
          ?.replace(/{membercount}/g, `${member.guild.memberCount}`);

        const { EmbedBuilder: EB } = await import('discord.js');
        const embed = new EB().setColor(cfg.joinEmbed.color || 0x2B5CFF);
        if (cfg.joinEmbed.title) embed.setTitle(replace(cfg.joinEmbed.title));
        if (cfg.joinEmbed.description) embed.setDescription(replace(cfg.joinEmbed.description));
        if (cfg.joinEmbed.footer) embed.setFooter({ text: replace(cfg.joinEmbed.footer) });
        if (cfg.joinEmbed.image) embed.setImage(cfg.joinEmbed.image);
        if (cfg.joinEmbed.thumbnail) embed.setThumbnail(member.user.displayAvatarURL({ size: 256 }));
        embed.setTimestamp();

        await ch.send({ embeds: [embed] }).catch(() => {});
      }
    }

    // 👻 Ghostjoin — ping le salon pendant 1 seconde
    if (cfg.ghostjoin?.enabled && cfg.ghostjoin?.channelIds?.length) {
      for (const channelId of cfg.ghostjoin.channelIds) {
        const ghostChannel = member.guild.channels.cache.get(channelId);
        if (ghostChannel) {
          // Envoie un message de ping
          const pingMsg = await ghostChannel.send(`<@${member.id}>`).catch(() => null);
          // Supprime le message après 1 seconde
          if (pingMsg) {
            setTimeout(() => {
              pingMsg.delete().catch(() => {});
            }, 1000);
          }
        }
      }
    }

    // 📩 Join DM
    if (cfg.joindm?.enabled && cfg.joindm?.message) {
      const replace = (str) => str
        ?.replace(/{user}/g, `<@${member.id}>`)
        ?.replace(/{username}/g, member.user.username)
        ?.replace(/{server}/g, member.guild.name)
        ?.replace(/{membercount}/g, `${member.guild.memberCount}`);
      await member.user.send(replace(cfg.joindm.message)).catch(() => {});
    }

    // Autorole
    if (cfg.autoroleId) {
      try { await member.roles.add(cfg.autoroleId); } catch {}
    }

    // Joinroles multiples
    if (cfg.joinRoles?.length) {
      for (const roleId of cfg.joinRoles) {
        await member.roles.add(roleId).catch(() => {});
      }
    }

    // Mise à jour compteurs
    await updateCounters(member.guild);

    // Log joinleave
    await sendLog(
      member.guild, 'joinleave',
      '📥 Membre arrivé',
      `**Membre:** ${member.user.tag} (<@${member.id}>)\n**Compte créé:** <t:${Math.floor(member.user.createdTimestamp / 1000)}:R>\n**Membres:** ${member.guild.memberCount}`
    );

    // Anti-raid
    if (!cfg.antiraid?.enabled) return;
    const now = Date.now();
    const raid = getRaidState();
    if (!raid[member.guild.id]) raid[member.guild.id] = [];
    raid[member.guild.id].push(now);
    const intervalMs = (cfg.antiraid.intervalSeconds || 10) * 1000;
    raid[member.guild.id] = raid[member.guild.id].filter(ts => now - ts <= intervalMs);
    saveRaidState(raid);

    if (raid[member.guild.id].length >= (cfg.antiraid.joinLimit || 5)) {
      await sendLog(
        member.guild, 'raid',
        '🚨 Anti-raid déclenché',
        `**${raid[member.guild.id].length} joins** en ${cfg.antiraid.intervalSeconds}s\n**Action:** ${cfg.antiraid.action}`
      );
    }
  }
};
