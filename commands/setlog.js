import { EmbedBuilder } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'setlog',
  async execute(message, args) {
    if (!message.member.permissions.has('Administrator')) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission administrateur requise.')
    ]});

    const type = (args[0] || '').toLowerCase();
    const channel = message.mentions.channels.first();
    const allowed = ['mod', 'msg', 'voice', 'joinleave', 'raid', 'ticket'];

    if (!allowed.includes(type)) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Types valides: `mod`, `msg`, `voice`, `joinleave`, `raid`, `ticket`')
    ]});

    if (!channel) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Mentionne un salon.')
    ]});

    const cfg = getGuildConfig(message.guild.id);
    cfg.logs[type] = channel.id;
    saveGuildConfig(message.guild.id, cfg);

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setDescription(`✅ Log \`${type}\` configuré sur ${channel}.`)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};


