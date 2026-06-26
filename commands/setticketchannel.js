import { EmbedBuilder } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'setticketchannel',
  async execute(message) {
    if (!message.member.permissions.has('Administrator')) {
      return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('❌ Permission administrateur requise.')] });
    }

    const channel = message.mentions.channels.first();
    if (!channel) return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('❌ Mentionne un salon.')] });

    const cfg = getGuildConfig(message.guild.id);
    cfg.ticket.panelChannelId = channel.id;
    saveGuildConfig(message.guild.id, cfg);

    await message.channel.send(`✅ Salon du panel ticket défini sur ${channel}.`);
  }
};


