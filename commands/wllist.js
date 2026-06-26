import { EmbedBuilder } from 'discord.js';
import { getGuildConfig } from '../utils/store.js';

export default {
  name: 'wllist',
  async execute(message) {
    const cfg = getGuildConfig(message.guild.id);

    const wlMentions = cfg.wl.length
      ? cfg.wl.map(id => `<@${id}>`).join('\n')
      : '*Aucun*';

    const managerMentions = cfg.managers.length
      ? cfg.managers.map(id => `<@${id}>`).join('\n')
      : '*Aucun*';

    return message.channel.send({ embeds: [
      new EmbedBuilder()
        .setColor(0x2B5CFF)
        .setTitle('📋 Whitelist & Managers')
        .addFields(
          { name: `👑 Managers (${cfg.managers.length})`, value: managerMentions, inline: false },
          { name: `✅ Whitelist (${cfg.wl.length})`, value: wlMentions, inline: false }
        )
        .setFooter({ text: message.guild.name })
        .setTimestamp()
    ]});
  }
};


