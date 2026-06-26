import { EmbedBuilder } from 'discord.js';
import { addSanction } from '../utils/store.js';

export default {
  name: 'ban',
  async execute(message, args) {
    const member = message.mentions.members.first();
    if (!member) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Mentionne un membre.')
    ]});

    const reason = args.slice(1).join(' ') || 'Aucune raison';

    // DM avant le ban
    try {
      await member.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setTitle('🔨 Tu as été banni')
          .addFields(
            { name: 'Serveur', value: message.guild.name, inline: true },
            { name: 'Raison', value: reason, inline: true }
          ).setTimestamp()
      ]});
    } catch {}

    await member.ban({ reason });
    addSanction(message.guild.id, member.id, { type: 'ban', reason, by: message.author.id });

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle('🔨 Membre banni')
        .addFields(
          { name: 'Membre', value: `${member}`, inline: true },
          { name: 'Raison', value: reason, inline: true }
        )
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};


