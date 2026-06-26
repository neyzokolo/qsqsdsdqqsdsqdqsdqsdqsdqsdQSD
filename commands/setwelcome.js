import { EmbedBuilder } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'setwelcome',
  async execute(message) {
    const channel = message.mentions.channels.first();
    if (!channel) return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('❌ Mentionne un salon.')] });

    const cfg = getGuildConfig(message.guild.id);
    cfg.welcomeChannelId = channel.id;
    saveGuildConfig(message.guild.id, cfg);

    message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('👋 Salon de bienvenue configuré.')] });
  }
};


