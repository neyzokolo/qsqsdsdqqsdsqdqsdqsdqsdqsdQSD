import { Client, GatewayIntentBits, Partials, Collection } from 'discord.js';
import fs from 'fs';
import 'dotenv/config';
import { ensureDataFiles } from './utils/store.js';

ensureDataFiles();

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
    client.removeAllListeners(ev.default.name);
    client.on(ev.default.name, (...args) => ev.default.execute(...args, client));
  }
}

client.once('clientReady', () => {
  console.log(`✅ ${client.user.tag} connecté avec le prefix ${client.prefix}`);
  client.user.setPresence({ status: 'online' });
});

// 🛡️ Anti-crash global
process.on('unhandledRejection', (error) => {
  if (error?.code === 10062) return; // Ignore interaction expirée
  console.error('[unhandledRejection]', error);
});
process.on('uncaughtException', (error) => {
  if (error?.code === 10062) return; // Ignore interaction expirée
  console.error('[uncaughtException]', error);
});

client.login(process.env.DISCORD_TOKEN);