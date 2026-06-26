import { EmbedBuilder } from 'discord.js';
import { getGuildConfig } from './store.js';

const colors = {
  msg: 0x3498db,
  mod: 0xe74c3c,
  voice: 0x9b59b6,
  joinleave: 0x2ecc71,
  raid: 0xff0000,
  role: 0xf39c12,
  boost: 0xff73fa,
  ticket: 0x2b5cff
};

export async function sendLog(guild, type, title, description, fields = []) {
  try {
    const cfg = getGuildConfig(guild.id);
    const channelId = cfg.logs[type];
    if (!channelId) return;

    const channel = guild.channels.cache.get(channelId);
    if (!channel) return;

    const embed = new EmbedBuilder()
      .setColor(colors[type] || 0x2b5cff)
      .setTitle(title)
      .setDescription(description)
      .setTimestamp();

    if (fields.length) embed.addFields(fields);

    await channel.send({ embeds: [embed] });
  } catch (err) {
    console.error('Erreur log:', err);
  }
}
