import { EmbedBuilder } from 'discord.js';
import { addSanction } from '../utils/store.js';

export default {
  name: 'warn',
  async execute(message, args) {
    const member = message.mentions.members.first();
    if (!member) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+warn @membre [raison]`')
    ]});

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
        .setTitle('⚠️ Avertissement envoyé')
        .addFields(
          { name: 'Membre', value: `${member}`, inline: true },
          { name: 'Raison', value: reason, inline: false }
        )
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};


