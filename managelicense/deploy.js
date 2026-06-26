import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getLicenseInfo, updateLicense } from './database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const deployedRoot = path.join(projectRoot, 'deployed_bots');

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function parseBotIdFromToken(token) {
  if (!token || typeof token !== 'string') return null;

  const firstChunk = token.split('.')[0];
  if (!firstChunk) return null;

  try {
    const decoded = Buffer.from(firstChunk, 'base64url').toString('utf8').trim();
    return /^\d{10,25}$/.test(decoded) ? decoded : null;
  } catch {
    return null;
  }
}

function writeMetaFile(botFolder, license) {
  const metaFile = path.join(botFolder, 'deployment.json');
  const payload = {
    licenseKey: license.licenseKey,
    botId: license.botId,
    ownerId: license.ownerId,
    deployed: license.deployed,
    deployedAt: license.deployedAt,
    deployedBy: license.deployedBy,
    updatedAt: license.updatedAt
  };

  fs.writeFileSync(metaFile, JSON.stringify(payload, null, 2), 'utf8');
}

function resolveRelativeBotFolder(licenseKey) {
  return path.join('deployed_bots', licenseKey);
}

export async function deployBot(licenseKey, options = {}) {
  const license = await getLicenseInfo(licenseKey);
  if (!license) {
    return { status: 'error', message: 'Licence introuvable.' };
  }

  const relativeFolder = resolveRelativeBotFolder(licenseKey);
  const absoluteFolder = path.join(projectRoot, relativeFolder);
  const parsedBotId = parseBotIdFromToken(options.token);
  const botId = parsedBotId || (license.botId && license.botId !== 'N/A' ? license.botId : 'N/A');

  ensureDir(deployedRoot);
  ensureDir(absoluteFolder);

  const updated = updateLicense(licenseKey, current => ({
    ...current,
    botId,
    token: options.token ?? current.token ?? null,
    deployed: true,
    botFolder: relativeFolder,
    deployedAt: current.deployedAt ?? Date.now(),
    deployedBy: options.deployedBy ?? current.deployedBy ?? null,
    updatedAt: Date.now()
  }));

  writeMetaFile(absoluteFolder, updated);

  return {
    status: 'success',
    message: 'Bot marked as deployed.',
    botFolder: relativeFolder,
    licenseInfo: updated
  };
}

export async function updateBot(licenseKey, options = {}) {
  const license = await getLicenseInfo(licenseKey);
  if (!license) {
    return { status: 'error', message: 'Licence introuvable.' };
  }

  const relativeFolder = license.botFolder || resolveRelativeBotFolder(licenseKey);
  const absoluteFolder = path.join(projectRoot, relativeFolder);
  const parsedBotId = parseBotIdFromToken(options.token);

  ensureDir(deployedRoot);
  ensureDir(absoluteFolder);

  const updated = updateLicense(licenseKey, current => ({
    ...current,
    botId: parsedBotId || current.botId || 'N/A',
    token: options.token ?? current.token ?? null,
    deployed: true,
    botFolder: relativeFolder,
    deployedAt: current.deployedAt ?? Date.now(),
    deployedBy: options.deployedBy ?? current.deployedBy ?? null,
    updatedAt: Date.now()
  }));

  writeMetaFile(absoluteFolder, updated);

  return {
    status: 'success',
    message: 'Bot metadata updated.',
    botFolder: relativeFolder,
    licenseInfo: updated
  };
}

export async function deleteBot(licenseKey) {
  const license = await getLicenseInfo(licenseKey);
  if (!license) {
    return { status: 'error', message: 'Licence introuvable.' };
  }

  if (license.botFolder) {
    const absoluteFolder = path.join(projectRoot, license.botFolder);
    if (fs.existsSync(absoluteFolder)) {
      fs.rmSync(absoluteFolder, { recursive: true, force: true });
    }
  }

  const updated = updateLicense(licenseKey, current => ({
    ...current,
    deployed: false,
    botFolder: null,
    token: null,
    updatedAt: Date.now()
  }));

  return {
    status: 'success',
    message: 'Bot metadata removed.',
    licenseInfo: updated
  };
}
