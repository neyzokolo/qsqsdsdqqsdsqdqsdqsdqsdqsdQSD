import { EmbedBuilder } from 'discord.js';
import { getTicket } from '../utils/store.js';

export default {
  name: 'add',
  async execute(message) {
    const ticket = getTicket(message.guild.id, message.channel.id);
    if (!ticket) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Cette commande doit être utilisée dans un ticket.')
    ]});

    const member = message.mentions.members.first();
    if (!member) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Mentionne un membre.')
    ]});

    await message.channel.permissionOverwrites.edit(member, {
      ViewChannel: true,
      SendMessages: true
    });

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF).setDescription(`✅ ${member} ajouté au ticket.`)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};


