import { EmbedBuilder } from 'discord.js';
import { addSanction } from '../utils/store.js';

export default {
  name: 'kick',
  async execute(message, args) {
    const member = message.mentions.members.first();
    if (!member) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+kick @membre [raison]`')
    ]});

    const reason = args.slice(1).join(' ') || 'Aucune raison';

    // DM avant le kick
    try {
      await member.send({ embeds: [
        new EmbedBuilder().setColor(0xFF4444)
          .setTitle('👢 Tu as été kick')
          .addFields(
            { name: 'Serveur', value: message.guild.name, inline: true },
            { name: 'Raison', value: reason, inline: true }
          ).setTimestamp()
      ]});
    } catch {}

    await member.kick(reason);
    addSanction(message.guild.id, member.id, { type: 'kick', reason, by: message.author.id });

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle('👢 Membre kick')
        .addFields(
          { name: 'Membre', value: `${member.user.tag}`, inline: true },
          { name: 'Raison', value: reason, inline: true }
        )
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};


