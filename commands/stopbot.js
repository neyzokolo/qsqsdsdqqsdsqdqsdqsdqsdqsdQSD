import { EmbedBuilder } from 'discord.js';
import fs from 'fs';
import path from 'path';

const ADMIN_IDS = ['1400111418358894646', '1493687984862789642', '1332072417878737062'];
const BOTS_DIR = './deployed_bots';

function stopBot(licenseKey) {
  const botFolder = path.join(BOTS_DIR, licenseKey.replace(/[^a-zA-Z0-9-]/g, '_'));
  const pidFile = path.join(botFolder, 'bot.pid');

  if (!fs.existsSync(botFolder)) {
    return { success: false, message: 'Bot introuvable.' };
  }

  if (!fs.existsSync(pidFile)) {
    return { success: false, message: 'Bot déjà arrêté.' };
  }

  try {
    const pid = parseInt(fs.readFileSync(pidFile, 'utf8').trim());
    process.kill(pid, 'SIGTERM');
    fs.unlinkSync(pidFile);
    return { success: true, message: 'Bot arrêté avec succès.', pid };
  } catch (err) {
    return { success: false, message: `Erreur: ${err.message}` };
  }
}

export default {
  name: 'stopbot',

  async execute(message, args) {
    if (!ADMIN_IDS.includes(message.author.id)) {
      return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('⛔ Permission refusée.')] });
    }

    const licenseKey = args[0];

    if (!licenseKey) {
      return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('❌ Usage: `+stopbot <licence>`\nExemple: `+stopbot GS-ABCD-1234-EFGH`')] });
    }

    const result = stopBot(licenseKey);

    const embed = new EmbedBuilder()
      .setColor(result.success ? '#00ff00' : '#ff0000')
      .setTitle(result.success ? '✅ Bot arrêté' : '❌ Erreur')
      .setDescription(result.message)
      .setTimestamp()
      .setFooter({ text: "Graph'Studio Deploy System" });

    if (result.success && result.pid) {
      embed.addFields({ name: '🔑 Licence', value: `\`${licenseKey}\``, inline: true });
      embed.addFields({ name: '🆔 PID', value: `\`${result.pid}\``, inline: true });
    }

    await message.channel.send({ embeds: [embed] });
  }
};


