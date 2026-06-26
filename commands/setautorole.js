import { EmbedBuilder } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'setautorole',
  async execute(message) {
    if (!message.member.permissions.has('Administrator')) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission administrateur requise.')
    ]});

    const role = message.mentions.roles.first();
    if (!role) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Mentionne un rôle.')
    ]});

    const cfg = getGuildConfig(message.guild.id);
    cfg.autoroleId = role.id;
    saveGuildConfig(message.guild.id, cfg);

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setDescription(`✅ Autorole défini sur ${role}.`)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};


