import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.resolve(__dirname, '../data');
const licensesFile = path.join(dataDir, 'licenses.json');
const logsFile = path.join(dataDir, 'license-logs.json');

function ensureJsonFile(filePath, fallbackValue) {
  if (!fs.existsSync(filePath)) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(fallbackValue, null, 2), 'utf8');
  }
}

function readJsonFile(filePath, fallbackValue) {
  ensureJsonFile(filePath, fallbackValue);

  try {
    const raw = fs.readFileSync(filePath, 'utf8').trim();
    if (!raw) return structuredClone(fallbackValue);
    return JSON.parse(raw);
  } catch (error) {
    console.error(`[LICENSE DB] Failed to read ${path.basename(filePath)}:`, error);
    return structuredClone(fallbackValue);
  }
}

function writeJsonFile(filePath, value) {
  ensureJsonFile(filePath, []);
  fs.writeFileSync(filePath, JSON.stringify(value, null, 2), 'utf8');
}

function isExpired(license) {
  return license?.expiresAt !== null && Number.isFinite(license?.expiresAt) && license.expiresAt <= Date.now();
}

function normalizeLicense(license) {
  return {
    userId: license.userId ?? null,
    botId: license.botId ?? 'N/A',
    durationDays: Number.isFinite(license.durationDays) ? license.durationDays : 30,
    licenseKey: license.licenseKey ?? null,
    expiresAt: license.expiresAt ?? null,
    createdAt: license.createdAt ?? Date.now(),
    deployed: Boolean(license.deployed),
    botFolder: license.botFolder ?? null,
    ownerId: license.ownerId ?? null,
    deployedAt: license.deployedAt ?? null,
    deployedBy: license.deployedBy ?? null,
    updatedAt: license.updatedAt ?? null,
    token: license.token ?? null
  };
}

export function readLicenses() {
  const licenses = readJsonFile(licensesFile, []);
  return Array.isArray(licenses) ? licenses.map(normalizeLicense) : [];
}

export function writeLicensesData(licenses) {
  const normalized = Array.isArray(licenses) ? licenses.map(normalizeLicense) : [];
  writeJsonFile(licensesFile, normalized);
  return normalized;
}

export async function createLicense(userId, botId = 'N/A', durationDays = 30, licenseKey) {
  const licenses = readLicenses();
  const expiresAt = durationDays >= 36500 ? null : Date.now() + durationDays * 24 * 60 * 60 * 1000;

  const newLicense = normalizeLicense({
    userId,
    botId: botId || 'N/A',
    durationDays,
    licenseKey,
    expiresAt,
    createdAt: Date.now(),
    deployed: false,
    botFolder: null,
    ownerId: null
  });

  licenses.push(newLicense);
  writeLicensesData(licenses);
  return newLicense;
}

export async function addLog(type, authorId, data = {}) {
  const logs = readJsonFile(logsFile, []);
  logs.push({
    type,
    authorId,
    data,
    createdAt: Date.now()
  });
  writeJsonFile(logsFile, logs);
}

export async function checkLicense(licenseKey) {
  const license = readLicenses().find(item => item.licenseKey === licenseKey);
  return Boolean(license) && !isExpired(license);
}

export async function isLicenseUsed(licenseKey) {
  const license = readLicenses().find(item => item.licenseKey === licenseKey);
  return Boolean(license?.deployed && license?.botFolder);
}

export async function getLicenseInfo(licenseKey) {
  return readLicenses().find(item => item.licenseKey === licenseKey) ?? null;
}

export function hasValidLicense(userId, botId) {
  return readLicenses().some(license => {
    if (isExpired(license)) return false;
    if (!license.deployed) return false;
    if (license.botId !== botId) return false;

    const matchesOwner = license.ownerId === userId;
    const matchesBuyer = license.userId === userId;
    const unassignedOwner = !license.ownerId && !license.userId;

    return matchesOwner || matchesBuyer || unassignedOwner;
  });
}

export function updateLicense(licenseKey, updater) {
  const licenses = readLicenses();
  const index = licenses.findIndex(item => item.licenseKey === licenseKey);
  if (index === -1) return null;

  const current = licenses[index];
  const next = typeof updater === 'function' ? updater(current) : { ...current, ...updater };
  licenses[index] = normalizeLicense(next);
  writeLicensesData(licenses);
  return licenses[index];
}
