import { AuditLogEvent, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig } from '../utils/store.js';
import { sendLog } from '../utils/logger.js';

// Tracker en mÃ©moire : { guildId: { userId: [timestamps] } }
if (!global.auditTracker) global.auditTracker = {};

const OWNER_IDS = ['1400111418358894646', '1493687984862789642', '1332072417878737062'];

async function punishExecutor(guild, executor, reason, module = null) {
  const member = await guild.members.fetch(executor.id).catch(() => null);
  if (!member) return;
  if (member.id === guild.ownerId) return;
  if (OWNER_IDS.includes(member.id)) return;

  const cfg = getGuildConfig(guild.id);
  const sanction = (module && cfg.punitions?.[module]) || cfg.punitions?.default || 'kick';

  try {
    // Toujours derank
    const roles = member.roles.cache.filter(r => r.id !== guild.roles.everyone.id);
    for (const [, role] of roles) await member.roles.remove(role).catch(() => {});

    if (sanction === 'ban') {
      await member.ban({ reason }).catch(() => {});
    } else if (sanction === 'kick') {
      await member.kick(reason).catch(() => {});
    }
    // 'derank' â†’ juste le derank dÃ©jÃ  fait
  } catch {}

  // Pingraid
  if (cfg.pingraid?.type) {
    const logChannelId = cfg.logs?.raid || cfg.logs?.mod;
    const logChannel = logChannelId ? guild.channels.cache.get(logChannelId) : null;
    const channel = logChannel || guild.channels.cache.find(c => c.isTextBased?.() && !c.isThread?.());
    if (channel) {
      let ping = '';
      if (cfg.pingraid.type === 'everyone') ping = '@everyone';
      else if (cfg.pingraid.type === 'here') ping = '@here';
      else if (cfg.pingraid.type === 'role' && cfg.pingraid.roleId) ping = `<@&${cfg.pingraid.roleId}>`;
      else if (cfg.pingraid.type === 'owners') ping = `<@${guild.ownerId}>`;
      if (ping) await channel.send({ content: `${ping} ðŸš¨ **Raid dÃ©tectÃ© !** ${executor.tag} a Ã©tÃ© sanctionnÃ© (${sanction}) â€” ${reason}` }).catch(() => {});
    }
  }

  await sendLog(guild, 'raid', 'ðŸš¨ Antiraid dÃ©clenchÃ©', `**ExÃ©cuteur:** ${executor.tag} (<@${executor.id}>)\n**Sanction:** ${sanction}\n**Raison:** ${reason}`);
}

export default {
  name: 'guildAuditLogEntry',
  async execute(auditLog, guild) {
    const cfg = getGuildConfig(guild.id);

    // â”€â”€ CREATELIMIT â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    const isCreateAction = [
      AuditLogEvent.ChannelCreate,
      AuditLogEvent.RoleCreate,
      AuditLogEvent.EmojiCreate,
      AuditLogEvent.StickerCreate,
      AuditLogEvent.ThreadCreate
    ].includes(auditLog.action);

    if (isCreateAction && cfg.createlimit?.enabled) {
      const executor = auditLog.executor;
      if (!executor || executor.bot) return;
      if (executor.id === guild.ownerId) return;
      if (OWNER_IDS.includes(executor.id)) return;

      const cfg2 = getGuildConfig(guild.id);
      if (cfg2.wl?.includes(executor.id) || cfg2.managers?.includes(executor.id)) return;

      const duration = (cfg.createlimit.duration || 60) * 1000;
      const now = Date.now();

      if (!global.auditTracker[guild.id]) global.auditTracker[guild.id] = {};
      if (!global.auditTracker[guild.id][executor.id]) global.auditTracker[guild.id][executor.id] = {};

      const lastCreate = global.auditTracker[guild.id][executor.id].lastCreate || 0;

      if (now - lastCreate < duration) {
        await punishExecutor(guild, executor, `Createlimit â€” crÃ©ation trop rapide (cooldown: ${cfg.createlimit.duration}s)`);
      }
      global.auditTracker[guild.id][executor.id].lastCreate = now;
    }

    // â”€â”€ ANTIUNBAN â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    if (auditLog.action === AuditLogEvent.MemberBanRemove && cfg.antiunban?.enabled) {
      const executor = auditLog.executor;
      if (!executor || executor.bot) return;
      if (executor.id === guild.ownerId) return;
      if (OWNER_IDS.includes(executor.id)) return;

      const cfg2 = getGuildConfig(guild.id);
      if (cfg2.wl?.includes(executor.id) || cfg2.managers?.includes(executor.id)) return;

      const max = cfg.antiunban.max || 3;
      const duration = (cfg.antiunban.duration || 10) * 1000;
      const now = Date.now();

      if (!global.auditTracker[guild.id]) global.auditTracker[guild.id] = {};
      if (!global.auditTracker[guild.id][executor.id]) global.auditTracker[guild.id][executor.id] = {};
      if (!global.auditTracker[guild.id][executor.id].unbans) global.auditTracker[guild.id][executor.id].unbans = [];

      global.auditTracker[guild.id][executor.id].unbans.push(now);
      global.auditTracker[guild.id][executor.id].unbans = global.auditTracker[guild.id][executor.id].unbans.filter(t => now - t <= duration);

      if (global.auditTracker[guild.id][executor.id].unbans.length >= max) {
        global.auditTracker[guild.id][executor.id].unbans = [];
        await punishExecutor(guild, executor, `Antiunban â€” ${max} dÃ©bans en ${cfg.antiunban.duration}s`);
      }
    }

    // â”€â”€ ANTIUPDATE â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    if (auditLog.action === AuditLogEvent.GuildUpdate && cfg.antiupdate?.enabled) {
      const executor = auditLog.executor;
      if (!executor || executor.bot) return;
      if (executor.id === guild.ownerId) return;
      if (OWNER_IDS.includes(executor.id)) return;

      const cfg2 = getGuildConfig(guild.id);
      if (cfg2.wl?.includes(executor.id) || cfg2.managers?.includes(executor.id)) return;

      const max = cfg.antiupdate.max || 3;
      const duration = (cfg.antiupdate.duration || 10) * 1000;
      const now = Date.now();

      if (!global.auditTracker[guild.id]) global.auditTracker[guild.id] = {};
      if (!global.auditTracker[guild.id][executor.id]) global.auditTracker[guild.id][executor.id] = {};
      if (!global.auditTracker[guild.id][executor.id].updates) global.auditTracker[guild.id][executor.id].updates = [];

      global.auditTracker[guild.id][executor.id].updates.push(now);
      global.auditTracker[guild.id][executor.id].updates = global.auditTracker[guild.id][executor.id].updates.filter(t => now - t <= duration);

      if (global.auditTracker[guild.id][executor.id].updates.length >= max) {
        global.auditTracker[guild.id][executor.id].updates = [];
        await punishExecutor(guild, executor, `Antiupdate â€” ${max} modifications en ${cfg.antiupdate.duration}s`);
      }
    }

    // â”€â”€ ANTITHREAD â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    if (auditLog.action === AuditLogEvent.ThreadCreate && cfg.antithread?.enabled) {
      const executor = auditLog.executor;
      if (!executor || executor.bot) return;
      if (executor.id === guild.ownerId) return;
      if (OWNER_IDS.includes(executor.id)) return;

      const cfg2 = getGuildConfig(guild.id);
      if (cfg2.wl?.includes(executor.id) || cfg2.managers?.includes(executor.id)) return;

      const max = cfg.antithread.max || 3;
      const duration = (cfg.antithread.duration || 10) * 1000;
      const now = Date.now();

      if (!global.auditTracker[guild.id]) global.auditTracker[guild.id] = {};
      if (!global.auditTracker[guild.id][executor.id]) global.auditTracker[guild.id][executor.id] = {};
      if (!global.auditTracker[guild.id][executor.id].threads) global.auditTracker[guild.id][executor.id].threads = [];

      global.auditTracker[guild.id][executor.id].threads.push(now);
      global.auditTracker[guild.id][executor.id].threads = global.auditTracker[guild.id][executor.id].threads.filter(t => now - t <= duration);

      if (global.auditTracker[guild.id][executor.id].threads.length >= max) {
        global.auditTracker[guild.id][executor.id].threads = [];
        await punishExecutor(guild, executor, `Antithread â€” ${max} threads en ${cfg.antithread.duration}s`);
      }
    }

    // â”€â”€ ANTISTICKER â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    if ((auditLog.action === AuditLogEvent.StickerCreate || auditLog.action === AuditLogEvent.StickerDelete) && cfg.antisticker?.enabled) {
      const executor = auditLog.executor;
      if (!executor || executor.bot) return;
      if (executor.id === guild.ownerId) return;
      if (OWNER_IDS.includes(executor.id)) return;

      const cfg2 = getGuildConfig(guild.id);
      if (cfg2.wl?.includes(executor.id) || cfg2.managers?.includes(executor.id)) return;

      const max = cfg.antisticker.max || 3;
      const duration = (cfg.antisticker.duration || 10) * 1000;
      const now = Date.now();

      if (!global.auditTracker[guild.id]) global.auditTracker[guild.id] = {};
      if (!global.auditTracker[guild.id][executor.id]) global.auditTracker[guild.id][executor.id] = {};
      if (!global.auditTracker[guild.id][executor.id].stickers) global.auditTracker[guild.id][executor.id].stickers = [];

      global.auditTracker[guild.id][executor.id].stickers.push(now);
      global.auditTracker[guild.id][executor.id].stickers = global.auditTracker[guild.id][executor.id].stickers.filter(t => now - t <= duration);

      if (global.auditTracker[guild.id][executor.id].stickers.length >= max) {
        global.auditTracker[guild.id][executor.id].stickers = [];
        await punishExecutor(guild, executor, `Antisticker â€” ${max} actions en ${cfg.antisticker.duration}s`);
      }
    }

    // â”€â”€ ANTIEMOTE â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    if ((auditLog.action === AuditLogEvent.EmojiCreate || auditLog.action === AuditLogEvent.EmojiDelete) && cfg.antiemote?.enabled) {
      const executor = auditLog.executor;
      if (!executor || executor.bot) return;
      if (executor.id === guild.ownerId) return;
      if (OWNER_IDS.includes(executor.id)) return;

      const cfg2 = getGuildConfig(guild.id);
      if (cfg2.wl?.includes(executor.id) || cfg2.managers?.includes(executor.id)) return;

      const max = cfg.antiemote.max || 3;
      const duration = (cfg.antiemote.duration || 10) * 1000;
      const now = Date.now();

      if (!global.auditTracker[guild.id]) global.auditTracker[guild.id] = {};
      if (!global.auditTracker[guild.id][executor.id]) global.auditTracker[guild.id][executor.id] = {};
      if (!global.auditTracker[guild.id][executor.id].emotes) global.auditTracker[guild.id][executor.id].emotes = [];

      global.auditTracker[guild.id][executor.id].emotes.push(now);
      global.auditTracker[guild.id][executor.id].emotes = global.auditTracker[guild.id][executor.id].emotes.filter(t => now - t <= duration);

      if (global.auditTracker[guild.id][executor.id].emotes.length >= max) {
        global.auditTracker[guild.id][executor.id].emotes = [];
        await punishExecutor(guild, executor, `Antiemote â€” ${max} actions en ${cfg.antiemote.duration}s`);
      }
    }

    // â”€â”€ ANTIDECO â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    if (auditLog.action === AuditLogEvent.MemberDisconnect && cfg.antideco?.enabled) {
      const executor = auditLog.executor;
      if (!executor || executor.bot) return;
      if (executor.id === guild.ownerId) return;
      if (OWNER_IDS.includes(executor.id)) return;

      const cfg2 = getGuildConfig(guild.id);
      if (cfg2.wl?.includes(executor.id) || cfg2.managers?.includes(executor.id)) return;

      const max = cfg.antideco.max || 3;
      const duration = (cfg.antideco.duration || 10) * 1000;
      const now = Date.now();

      if (!global.auditTracker[guild.id]) global.auditTracker[guild.id] = {};
      if (!global.auditTracker[guild.id][executor.id]) global.auditTracker[guild.id][executor.id] = {};
      if (!global.auditTracker[guild.id][executor.id].decos) global.auditTracker[guild.id][executor.id].decos = [];

      global.auditTracker[guild.id][executor.id].decos.push(now);
      global.auditTracker[guild.id][executor.id].decos = global.auditTracker[guild.id][executor.id].decos.filter(t => now - t <= duration);

      if (global.auditTracker[guild.id][executor.id].decos.length >= max) {
        global.auditTracker[guild.id][executor.id].decos = [];
        await punishExecutor(guild, executor, `Antideco â€” ${max} dÃ©connexions en ${cfg.antideco.duration}s`);
      }
    }

    // â”€â”€ ANTIBOT â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    if (auditLog.action === AuditLogEvent.BotAdd && cfg.antibot?.enabled) {
      const executor = auditLog.executor;
      if (!executor) return;
      if (executor.id === guild.ownerId) return;
      if (OWNER_IDS.includes(executor.id)) return;

      const cfg2 = getGuildConfig(guild.id);
      if (cfg2.wl?.includes(executor.id) || cfg2.managers?.includes(executor.id)) return;

      const max = cfg.antibot.max || 1;
      const duration = 30000;
      const now = Date.now();

      if (!global.auditTracker[guild.id]) global.auditTracker[guild.id] = {};
      if (!global.auditTracker[guild.id][executor.id]) global.auditTracker[guild.id][executor.id] = {};
      if (!global.auditTracker[guild.id][executor.id].bots) global.auditTracker[guild.id][executor.id].bots = [];

      global.auditTracker[guild.id][executor.id].bots.push(now);
      global.auditTracker[guild.id][executor.id].bots = global.auditTracker[guild.id][executor.id].bots.filter(t => now - t <= duration);

      // Kick le bot ajoutÃ©
      const addedBot = guild.members.cache.get(auditLog.target?.id);
      if (addedBot) await addedBot.kick('Antibot â€” ajout de bot non autorisÃ©').catch(() => {});

      if (global.auditTracker[guild.id][executor.id].bots.length >= max) {
        global.auditTracker[guild.id][executor.id].bots = [];
        await punishExecutor(guild, executor, `Antibot â€” ${max} bot(s) ajoutÃ©(s)`);
      }
    }

    // â”€â”€ ANTIBAN â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    if (auditLog.action === AuditLogEvent.MemberBanAdd && cfg.antiban?.enabled) {
      const executor = auditLog.executor;
      if (!executor || executor.bot) return;
      if (executor.id === guild.ownerId) return;
      if (OWNER_IDS.includes(executor.id)) return;

      const cfg2 = getGuildConfig(guild.id); // re-fetch pour avoir les wl/managers
      if (cfg2.wl?.includes(executor.id) || cfg2.managers?.includes(executor.id)) return;

      const max = cfg.antiban.max || 3;
      const duration = (cfg.antiban.duration || 10) * 1000;
      const now = Date.now();

      if (!global.auditTracker[guild.id]) global.auditTracker[guild.id] = {};
      if (!global.auditTracker[guild.id][executor.id]) global.auditTracker[guild.id][executor.id] = {};
      if (!global.auditTracker[guild.id][executor.id].bans) global.auditTracker[guild.id][executor.id].bans = [];

      const tracker = global.auditTracker[guild.id][executor.id].bans;
      tracker.push(now);
      global.auditTracker[guild.id][executor.id].bans = tracker.filter(t => now - t <= duration);

      if (global.auditTracker[guild.id][executor.id].bans.length >= max) {
        global.auditTracker[guild.id][executor.id].bans = [];
        await punishExecutor(guild, executor, `Antiban â€” ${max} bans en ${cfg.antiban.duration}s`);
      }
    }

    // â”€â”€ ANTIKICK â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    if (auditLog.action === AuditLogEvent.MemberKick && cfg.antikick?.enabled) {
      const executor = auditLog.executor;
      if (!executor || executor.bot) return;
      if (executor.id === guild.ownerId) return;
      if (OWNER_IDS.includes(executor.id)) return;

      const cfg2 = getGuildConfig(guild.id);
      if (cfg2.wl?.includes(executor.id) || cfg2.managers?.includes(executor.id)) return;

      const max = cfg.antikick.max || 3;
      const duration = (cfg.antikick.duration || 10) * 1000;
      const now = Date.now();

      if (!global.auditTracker[guild.id]) global.auditTracker[guild.id] = {};
      if (!global.auditTracker[guild.id][executor.id]) global.auditTracker[guild.id][executor.id] = {};
      if (!global.auditTracker[guild.id][executor.id].kicks) global.auditTracker[guild.id][executor.id].kicks = [];

      const tracker = global.auditTracker[guild.id][executor.id].kicks;
      tracker.push(Date.now());
      global.auditTracker[guild.id][executor.id].kicks = tracker.filter(t => Date.now() - t <= duration);

      if (global.auditTracker[guild.id][executor.id].kicks.length >= max) {
        global.auditTracker[guild.id][executor.id].kicks = [];
        await punishExecutor(guild, executor, `Antikick â€” ${max} kicks en ${cfg.antikick.duration}s`);
      }
    }

    // â”€â”€ ANTICHANNEL â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    if ((auditLog.action === AuditLogEvent.ChannelCreate || auditLog.action === AuditLogEvent.ChannelDelete) && cfg.antichannel?.enabled) {
      const executor = auditLog.executor;
      if (!executor || executor.bot) return;
      if (executor.id === guild.ownerId) return;
      if (OWNER_IDS.includes(executor.id)) return;

      const cfg2 = getGuildConfig(guild.id);
      if (cfg2.wl?.includes(executor.id) || cfg2.managers?.includes(executor.id)) return;

      const max = cfg.antichannel.max || 3;
      const duration = (cfg.antichannel.duration || 10) * 1000;
      const now = Date.now();

      if (!global.auditTracker[guild.id]) global.auditTracker[guild.id] = {};
      if (!global.auditTracker[guild.id][executor.id]) global.auditTracker[guild.id][executor.id] = {};
      if (!global.auditTracker[guild.id][executor.id].channels) global.auditTracker[guild.id][executor.id].channels = [];

      global.auditTracker[guild.id][executor.id].channels.push(now);
      global.auditTracker[guild.id][executor.id].channels = global.auditTracker[guild.id][executor.id].channels.filter(t => now - t <= duration);

      if (global.auditTracker[guild.id][executor.id].channels.length >= max) {
        global.auditTracker[guild.id][executor.id].channels = [];
        await punishExecutor(guild, executor, `Antichannel â€” ${max} actions en ${cfg.antichannel.duration}s`);
      }
    }

    // â”€â”€ ANTIROLE â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    if ((auditLog.action === AuditLogEvent.RoleCreate || auditLog.action === AuditLogEvent.RoleDelete) && cfg.antirole?.enabled) {
      const executor = auditLog.executor;
      if (!executor || executor.bot) return;
      if (executor.id === guild.ownerId) return;
      if (OWNER_IDS.includes(executor.id)) return;

      const cfg2 = getGuildConfig(guild.id);
      if (cfg2.wl?.includes(executor.id) || cfg2.managers?.includes(executor.id)) return;

      const max = cfg.antirole.max || 3;
      const duration = (cfg.antirole.duration || 10) * 1000;
      const now = Date.now();

      if (!global.auditTracker[guild.id]) global.auditTracker[guild.id] = {};
      if (!global.auditTracker[guild.id][executor.id]) global.auditTracker[guild.id][executor.id] = {};
      if (!global.auditTracker[guild.id][executor.id].roles) global.auditTracker[guild.id][executor.id].roles = [];

      global.auditTracker[guild.id][executor.id].roles.push(now);
      global.auditTracker[guild.id][executor.id].roles = global.auditTracker[guild.id][executor.id].roles.filter(t => now - t <= duration);

      if (global.auditTracker[guild.id][executor.id].roles.length >= max) {
        global.auditTracker[guild.id][executor.id].roles = [];
        await punishExecutor(guild, executor, `Antirole â€” ${max} actions en ${cfg.antirole.duration}s`);
      }
    }
  }
};
