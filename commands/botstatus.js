import { EmbedBuilder } from 'discord.js';
import fs from 'fs';
import path from 'path';

const ADMIN_IDS = ['1400111418358894646', '1493687984862789642', '1332072417878737062'];
const BOTS_DIR = './deployed_bots';

function getBotStatus(botFolder) {
  const pidFile = path.join(botFolder, 'bot.pid');
  
  if (!fs.existsSync(pidFile)) {
    return { status: '🔴 Arrêté', pid: null };
  }

  try {
    const pid = parseInt(fs.readFileSync(pidFile, 'utf8').trim());
    
    // Vérifie si le processus existe
    try {
      process.kill(pid, 0); // Signal 0 = test si le processus existe
      return { status: '🟢 En ligne', pid };
    } catch {
      return { status: '🔴 Arrêté (PID invalide)', pid: null };
    }
  } catch {
    return { status: '🔴 Erreur', pid: null };
  }
}

function getLastLog(botFolder, lines = 5) {
  const logFile = path.join(botFolder, 'bot.log');
  
  if (!fs.existsSync(logFile)) {
    return 'Aucun log disponible';
  }

  try {
    const content = fs.readFileSync(logFile, 'utf8');
    const allLines = content.split('\n').filter(l => l.trim());
    const lastLines = allLines.slice(-lines);
    return lastLines.join('\n') || 'Log vide';
  } catch {
    return 'Erreur lecture log';
  }
}

export default {
  name: 'botstatus',

  async execute(message) {
    if (!ADMIN_IDS.includes(message.author.id)) {
      return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('⛔ Permission refusée.')] });
    }

    if (!fs.existsSync(BOTS_DIR)) {
      return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('📂 Aucun bot déployé pour le moment.')] });
    }

    const botFolders = fs.readdirSync(BOTS_DIR).filter(f => {
      const fullPath = path.join(BOTS_DIR, f);
      return fs.statSync(fullPath).isDirectory();
    });

    if (botFolders.length === 0) {
      return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('📂 Aucun bot déployé pour le moment.')] });
    }

    const embed = new EmbedBuilder()
      .setColor('#2b5cff')
      .setTitle('📊 Statut des bots déployés')
      .setDescription(`Total: **${botFolders.length}** bot(s)`)
      .setTimestamp()
      .setFooter({ text: "Graph'Studio Deploy System" });

    for (const folder of botFolders) {
      const fullPath = path.join(BOTS_DIR, folder);
      const { status, pid } = getBotStatus(fullPath);
      const lastLog = getLastLog(fullPath, 3);

      embed.addFields({
        name: `🔑 ${folder}`,
        value: [
          `**Statut:** ${status}`,
          pid ? `**PID:** \`${pid}\`` : '',
          `**Logs récents:**\n\`\`\`${lastLog.slice(0, 200)}\`\`\``
        ].filter(Boolean).join('\n'),
        inline: false
      });
    }

    await message.channel.send({ embeds: [embed] });
  }
};


