import { EmbedBuilder } from 'discord.js';
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';

const ADMIN_IDS = ['1400111418358894646', '1493687984862789642', '1332072417878737062'];
const BOTS_DIR = './deployed_bots';

function stopBot(botFolder) {
  const pidFile = path.join(botFolder, 'bot.pid');
  
  if (!fs.existsSync(pidFile)) return false;

  try {
    const pid = parseInt(fs.readFileSync(pidFile, 'utf8').trim());
    process.kill(pid, 'SIGTERM');
    fs.unlinkSync(pidFile);
    return true;
  } catch {
    return false;
  }
}

function startBot(botFolder) {
  const logFile = fs.openSync(path.join(botFolder, 'bot.log'), 'a');

  const child = spawn('node', ['index.js'], {
    cwd: botFolder,
    detached: true,
    stdio: ['ignore', logFile, logFile]
  });

  child.unref();
  return child.pid;
}

function savePid(botFolder, pid) {
  fs.writeFileSync(path.join(botFolder, 'bot.pid'), String(pid));
}

function restartBot(licenseKey) {
  const botFolder = path.join(BOTS_DIR, licenseKey.replace(/[^a-zA-Z0-9-]/g, '_'));

  if (!fs.existsSync(botFolder)) {
    return { success: false, message: 'Bot introuvable.' };
  }

  try {
    // Arrête le bot s'il tourne
    stopBot(botFolder);

    // Attend 1 seconde
    const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));
    return wait(1000).then(() => {
      // Redémarre
      const pid = startBot(botFolder);
      savePid(botFolder, pid);

      return { success: true, message: 'Bot redémarré avec succès.', pid };
    });
  } catch (err) {
    return { success: false, message: `Erreur: ${err.message}` };
  }
}

export default {
  name: 'restartbot',

  async execute(message, args) {
    if (!ADMIN_IDS.includes(message.author.id)) {
      return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('⛔ Permission refusée.')] });
    }

    const licenseKey = args[0];

    if (!licenseKey) {
      return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('❌ Usage: `+restartbot <licence>`\nExemple: `+restartbot GS-ABCD-1234-EFGH`')] });
    }

    const result = await restartBot(licenseKey);

    const embed = new EmbedBuilder()
      .setColor(result.success ? '#00ff00' : '#ff0000')
      .setTitle(result.success ? '🔄 Bot redémarré' : '❌ Erreur')
      .setDescription(result.message)
      .setTimestamp()
      .setFooter({ text: "Graph'Studio Deploy System" });

    if (result.success && result.pid) {
      embed.addFields({ name: '🔑 Licence', value: `\`${licenseKey}\``, inline: true });
      embed.addFields({ name: '🆔 Nouveau PID', value: `\`${result.pid}\``, inline: true });
    }

    await message.channel.send({ embeds: [embed] });
  }
};


