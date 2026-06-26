// index.js pour les bots déployés — sans restoreDeployedBots
import { Client, GatewayIntentBits, Partials, Collection } from 'discord.js';
import fs from 'fs';
import 'dotenv/config';
import { ensureDataFiles } from './utils/store.js';

ensureDataFiles();

// Initialise global.buyers dès le démarrage
if (!global.buyers) global.buyers = [];

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildModeration,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildPresences,
    GatewayIntentBits.GuildMessageReactions
  ],
  partials: [Partials.Channel, Partials.Message, Partials.Reaction]
});

client.prefix = process.env.PREFIX || '+';
client.commands = new Collection();

const commandFiles = fs.readdirSync('./commands').filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
  const cmd = await import(`./commands/${file}`);
  if (cmd?.default?.name) {
    client.commands.set(cmd.default.name, cmd.default);
  }
}

const eventFiles = fs.readdirSync('./events').filter(file => file.endsWith('.js'));

for (const file of eventFiles) {
  const ev = await import(`./events/${file}`);
  if (ev?.default?.name && ev?.default?.execute) {
    client.on(ev.default.name, (...args) => ev.default.execute(...args, client));
  }
}

client.once('clientReady', () => {
  console.log(`✅ ${client.user.tag} connecté avec le prefix ${client.prefix}`);
  client.user.setPresence({ status: 'online' });
});

// Charge les buyers globaux depuis data/config.json AVANT le login
try {
  const configPath = './data/config.json';
  if (fs.existsSync(configPath)) {
    const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    if (config._globalBuyers && Array.isArray(config._globalBuyers)) {
      global.buyers = config._globalBuyers;
      console.log(`✅ ${global.buyers.length} buyer(s) global(aux) chargé(s) depuis config.json`);
    } else {
      console.log('⚠️ Aucun buyer global trouvé dans config.json');
    }
  } else {
    console.log('⚠️ Fichier config.json introuvable');
  }
} catch (err) {
  console.error('❌ Erreur chargement buyers:', err.message);
}

client.login(process.env.DISCORD_TOKEN).catch(err => {
  console.error('❌ Erreur login Discord:', err.message);
  process.exit(1);
});

// Gestionnaires d'erreurs globaux pour éviter les crashes
process.on('unhandledRejection', (error) => {
  console.error('❌ Unhandled promise rejection:', error);
});

process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught exception:', error);
});
