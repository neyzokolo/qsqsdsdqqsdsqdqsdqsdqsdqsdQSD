import { EmbedBuilder } from 'discord.js';
import { getGuildConfig } from '../utils/store.js';
import { buildPanel } from '../utils/ticketPanel.js';

export default {
  name: 'panelticket',
  async execute(message) {
    if (!message.member.permissions.has('Administrator')) {
      return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('❌ Permission administrateur requise.')] });
    }

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.ticket.panelChannelId) {
      return message.channel.send('❌ Configure d\'abord `+setticketchannel #salon`.');
    }
    if (!cfg.ticket.options.length) {
      return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('❌ Ajoute au moins une option avec `+addticketoption`.')] });
    }

    const channel = message.guild.channels.cache.get(cfg.ticket.panelChannelId);
    if (!channel) return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('❌ Salon panel introuvable.')] });

    await channel.send(buildPanel(message.guild.id));
    await message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('✅ Panel ticket envoyé.')] });
  }
};


