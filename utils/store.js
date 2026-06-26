import fs from 'fs';

const DATA_DIR = './data';
const FILES = {
  config: `${DATA_DIR}/config.json`,
  tickets: `${DATA_DIR}/tickets.json`,
  raid: `${DATA_DIR}/raid.json`,
  sanctions: `${DATA_DIR}/sanctions.json`
};

export function ensureDataFiles() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);

  if (!fs.existsSync(FILES.config)) {
    fs.writeFileSync(FILES.config, JSON.stringify({}, null, 2));
  }
  if (!fs.existsSync(FILES.tickets)) {
    fs.writeFileSync(FILES.tickets, JSON.stringify({}, null, 2));
  }
  if (!fs.existsSync(FILES.raid)) {
    fs.writeFileSync(FILES.raid, JSON.stringify({}, null, 2));
  }
  if (!fs.existsSync(FILES.sanctions)) {
    fs.writeFileSync(FILES.sanctions, JSON.stringify({}, null, 2));
  }
}

function readJson(path) {
  ensureDataFiles();
  return JSON.parse(fs.readFileSync(path, 'utf8'));
}

function writeJson(path, data) {
  ensureDataFiles();
  fs.writeFileSync(path, JSON.stringify(data, null, 2));
}

export function getGuildConfig(guildId) {
  const data = readJson(FILES.config);
  if (!data[guildId]) {
    data[guildId] = {
      logs: {
        mod: null,
        msg: null,
        voice: null,
        joinleave: null,
        raid: null
      },
      ticket: {
        panelChannelId: null,
        categoryId: null,
        staffRoleId: null,
        transcriptChannelId: null,
        maxOpenPerUser: 1,
        options: [],
        claimEnabled: false,
        autoclaim: false,
        autoDelete: false,
        closeOnLeave: false,
        claimLock: false,
        claimButton: false,
        closeButton: false,
        transcriptDM: false,
        forbiddenRoles: []
      },
      autoroleId: null,
      antiraid: {
        enabled: false,
        joinLimit: 5,
        intervalSeconds: 10,
        action: 'notify'
      },
      wl: [],       // whitelist userIds autorisés à utiliser les commandes
      managers: [], // managers userIds autorisés à gérer la WL
      prefix: null  // prefix personnalisé (null = utilise le prefix global)
    };
    writeJson(FILES.config, data);
  }
  // Migration: ajoute wl/managers si absent
  if (!data[guildId].wl) data[guildId].wl = [];
  if (!data[guildId].managers) data[guildId].managers = [];
  if (!data[guildId].autopublish) data[guildId].autopublish = [];
  if (!data[guildId].captcha) data[guildId].captcha = { enabled: false, channelId: null, verifiedRoleId: null };
  if (!data[guildId].cmdPerms) data[guildId].cmdPerms = {};
  if (!data[guildId].permRoles) data[guildId].permRoles = {};
  if (!data[guildId].counters) data[guildId].counters = [];
  if (data[guildId].hideReply === undefined) data[guildId].hideReply = false;
  if (!data[guildId].modmail) data[guildId].modmail = { enabled: false, channelId: null, staffRoleId: null, openThreads: {} };
  if (!data[guildId].joindm) data[guildId].joindm = { enabled: false, message: null };
  if (!data[guildId].joinchannel) data[guildId].joinchannel = { channelId: null };
  if (!data[guildId].joinEmbed) data[guildId].joinEmbed = { enabled: false, channelId: null };
  if (!data[guildId].welcome) data[guildId].welcome = { enabled: false, mode: 'text', channelId: null, joinCounts: {} };
  if (!data[guildId].roleMenus) data[guildId].roleMenus = {};
  if (!data[guildId].autoreacts) data[guildId].autoreacts = [];
  if (!data[guildId].backups) data[guildId].backups = [];
  // Migration: nouveaux champs ticket
  const t = data[guildId].ticket;
  if (t.claimEnabled === undefined) t.claimEnabled = false;
  if (t.autoclaim === undefined) t.autoclaim = false;
  if (t.autoDelete === undefined) t.autoDelete = false;
  if (t.closeOnLeave === undefined) t.closeOnLeave = false;
  if (t.claimLock === undefined) t.claimLock = false;
  if (t.claimButton === undefined) t.claimButton = false;
  if (t.closeButton === undefined) t.closeButton = false;
  if (t.transcriptDM === undefined) t.transcriptDM = false;
  if (!t.forbiddenRoles) t.forbiddenRoles = [];
  return data[guildId];
}

export function saveGuildConfig(guildId, cfg) {
  const data = readJson(FILES.config);
  data[guildId] = cfg;
  writeJson(FILES.config, data);
}

export function getTickets() {
  return readJson(FILES.tickets);
}

export function saveTickets(data) {
  writeJson(FILES.tickets, data);
}

export function createTicket(guildId, channelId, payload) {
  const data = getTickets();
  if (!data[guildId]) data[guildId] = {};
  data[guildId][channelId] = payload;
  saveTickets(data);
}

export function getTicket(guildId, channelId) {
  const data = getTickets();
  return data[guildId]?.[channelId] || null;
}

export function updateTicket(guildId, channelId, partial) {
  const data = getTickets();
  if (!data[guildId]?.[channelId]) return;
  data[guildId][channelId] = { ...data[guildId][channelId], ...partial };
  saveTickets(data);
}

export function countOpenTicketsForUser(guildId, userId) {
  const data = getTickets();
  const guildTickets = data[guildId] || {};
  return Object.values(guildTickets).filter(t => t.ownerId === userId && !t.closed).length;
}

export function getRaidState() {
  return readJson(FILES.raid);
}

export function saveRaidState(data) {
  writeJson(FILES.raid, data);
}

export function getSanctions(guildId) {
  const data = readJson(FILES.sanctions);
  return data[guildId] || {};
}

export function addSanction(guildId, userId, sanction) {
  const data = readJson(FILES.sanctions);
  if (!data[guildId]) data[guildId] = {};
  if (!data[guildId][userId]) data[guildId][userId] = [];
  data[guildId][userId].push({ ...sanction, date: Date.now() });
  writeJson(FILES.sanctions, data);
}

export function clearUserSanctions(guildId, userId) {
  const data = readJson(FILES.sanctions);
  if (data[guildId]) delete data[guildId][userId];
  writeJson(FILES.sanctions, data);
}

export function clearAllSanctions(guildId) {
  const data = readJson(FILES.sanctions);
  data[guildId] = {};
  writeJson(FILES.sanctions, data);
}
