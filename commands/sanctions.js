import { EmbedBuilder } from 'discord.js';
import { getSanctions, clearUserSanctions, clearAllSanctions } from '../utils/store.js';

export default {
  name: 'sanctions',
  async execute(message, args) {
    if (!message.member.permissions.has('Administrator')) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission administrateur requise.')
    ]});

    const sub = (args[0] || '').toLowerCase();

    // +sanctions clear <@membre>
    if (sub === 'clear') {
      const member = message.mentions.members.first();
      if (!member) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+sanctions clear @membre`')
      ]});

      clearUserSanctions(message.guild.id, member.id);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setDescription(`✅ Sanctions de ${member} supprimées.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +sanctions clearall
    if (sub === 'clearall') {
      clearAllSanctions(message.guild.id);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setDescription('✅ Toutes les sanctions du serveur ont été supprimées.')
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription('❌ Usage: `+sanctions clear @membre` ou `+sanctions clearall`')
    ]});
  }
};


