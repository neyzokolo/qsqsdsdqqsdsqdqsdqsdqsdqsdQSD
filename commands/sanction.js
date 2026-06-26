import { EmbedBuilder } from 'discord.js';
import { getSanctions, addSanction } from '../utils/store.js';

const typeEmoji = { ban: '🔨', kick: '👢', mute: '🔇', warn: '⚠️' };

export default {
  name: 'sanction',
  async execute(message, args) {
    const member = message.mentions.members.first();
    if (!member) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription('❌ Usage: `+sanction @membre [raison]` pour ajouter un warn\nOu `+sanction voir @membre` pour voir les sanctions')
    ]});

    // +sanction voir @membre
    if ((args[0] || '').toLowerCase() === 'voir') {
      const guildSanctions = getSanctions(message.guild.id);
      const userSanctions = guildSanctions[member.id] || [];

      if (!userSanctions.length) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setDescription(`✅ Aucune sanction pour ${member}.`)
      ]});

      const list = userSanctions.map((s, i) => {
        const emoji = typeEmoji[s.type] || '•';
        const date = `<t:${Math.floor(s.date / 1000)}:d>`;
        const dur = s.duration ? ` (${s.duration})` : '';
        return `\`${i + 1}.\` ${emoji} **${s.type}**${dur} — ${s.reason} — ${date}`;
      }).join('\n');

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle(`📋 Sanctions de ${member.user.tag} (${userSanctions.length})`)
          .setDescription(list)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +sanction @membre [raison] → ajoute un warn
    const reason = args.slice(1).join(' ') || 'Aucune raison';
    addSanction(message.guild.id, member.id, { type: 'warn', reason, by: message.author.id });

    // DM au membre
    try {
      await member.send({ embeds: [
        new EmbedBuilder().setColor(0xFFA500)
          .setTitle('⚠️ Tu as reçu un avertissement')
          .addFields(
            { name: 'Serveur', value: message.guild.name, inline: true },
            { name: 'Raison', value: reason, inline: true }
          ).setTimestamp()
      ]});
    } catch {}

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle('⚠️ Sanction ajoutée')
        .addFields(
          { name: 'Membre', value: `${member}`, inline: true },
          { name: 'Type', value: 'Warn', inline: true },
          { name: 'Raison', value: reason, inline: false }
        )
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};


