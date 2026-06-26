import { EmbedBuilder } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'addticketoption',
  async execute(message, args) {
    if (!message.member.permissions.has('Administrator')) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission administrateur requise.')
    ]});

    const [value, label, emoji, ...rest] = args;
    const description = rest.join(' ');

    if (!value || !label) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+addticketoption support Support 📌 Aide générale`')
    ]});

    const cfg = getGuildConfig(message.guild.id);
    cfg.ticket.options.push({
      value: value.toLowerCase(),
      label,
      emoji: emoji || null,
      description: description || 'Aucune description'
    });
    saveGuildConfig(message.guild.id, cfg);

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setDescription(`✅ Option ticket **${label}** ajoutée.`)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};


