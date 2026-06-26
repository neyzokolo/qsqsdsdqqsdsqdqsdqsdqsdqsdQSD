import { EmbedBuilder } from 'discord.js';
import { addSanction } from '../utils/store.js';

export default {
  name: 'mute',
  async execute(message, args) {
    // +mute list
    if ((args[0] || '').toLowerCase() === 'list') {
      const timedOut = message.guild.members.cache.filter(m => m.communicationDisabledUntilTimestamp && m.communicationDisabledUntilTimestamp > Date.now());

      if (!timedOut.size) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF).setDescription('✅ Aucun membre en timeout.')
      ]});

      const list = timedOut.map(m => `• ${m} — expire <t:${Math.floor(m.communicationDisabledUntilTimestamp / 1000)}:R>`).join('\n');

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle(`🔇 Membres en timeout (${timedOut.size})`)
          .setDescription(list)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    const member = message.mentions.members.first();
    if (!member) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+mute @membre [durée] [raison]` ou `+mute list`')
    ]});

    let ms = 60000;
    const durStr = args[1];
    if (durStr) {
      const val = parseInt(durStr);
      if (durStr.endsWith('j')) ms = val * 86400000;
      else if (durStr.endsWith('h')) ms = val * 3600000;
      else if (durStr.endsWith('m')) ms = val * 60000;
    }

    const reason = args.slice(2).join(' ') || 'Aucune raison';

    // DM avant le mute
    try {
      await member.send({ embeds: [
        new EmbedBuilder().setColor(0xFFA500)
          .setTitle('🔇 Tu as été mute')
          .addFields(
            { name: 'Serveur', value: message.guild.name, inline: true },
            { name: 'Durée', value: durStr || '1m', inline: true },
            { name: 'Raison', value: reason, inline: false }
          ).setTimestamp()
      ]});
    } catch {}

    await member.timeout(ms, reason);
    addSanction(message.guild.id, member.id, { type: 'mute', duration: durStr || '1m', reason, by: message.author.id });

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle('🔇 Membre mute')
        .addFields(
          { name: 'Membre', value: `${member}`, inline: true },
          { name: 'Durée', value: durStr || '1m', inline: true },
          { name: 'Raison', value: reason, inline: false }
        )
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};


