import fs from 'fs';

const FILE = './data/leveling.json';

function ensureFile() {
  if (!fs.existsSync('./data')) fs.mkdirSync('./data');
  if (!fs.existsSync(FILE)) fs.writeFileSync(FILE, JSON.stringify({}, null, 2));
}

export function readLeveling() {
  ensureFile();
  return JSON.parse(fs.readFileSync(FILE, 'utf8'));
}

export function writeLeveling(data) {
  ensureFile();
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

export function getXpNeeded(level) {
  return 100 + level * 20;
}

export function getUserData(guildId, userId) {
  const data = readLeveling();
  if (!data[guildId]) data[guildId] = {};
  if (!data[guildId][userId]) data[guildId][userId] = { xp: 0, level: 0, totalXp: 0 };
  return data[guildId][userId];
}

export function addXp(guildId, userId, amount) {
  const data = readLeveling();
  if (!data[guildId]) data[guildId] = {};
  if (!data[guildId][userId]) data[guildId][userId] = { xp: 0, level: 0, totalXp: 0 };

  const user = data[guildId][userId];
  user.xp += amount;
  user.totalXp = (user.totalXp || 0) + amount;

  let leveledUp = false;
  while (user.xp >= getXpNeeded(user.level)) {
    user.xp -= getXpNeeded(user.level);
    user.level++;
    leveledUp = true;
  }

  writeLeveling(data);
  return { ...user, leveledUp };
}

export function getLeaderboard(guildId) {
  const data = readLeveling();
  const guild = data[guildId] || {};
  return Object.entries(guild)
    .map(([userId, d]) => ({ userId, ...d }))
    .sort((a, b) => b.level !== a.level ? b.level - a.level : b.xp - a.xp);
}
