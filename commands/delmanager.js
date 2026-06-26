import { EmbedBuilder } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

const ADMIN_IDS = ['1400111418358894646', '1493687984862789642', '1332072417878737062'];

export default {
  name: 'delbuy',
  async execute(message) {
    if (!ADMIN_IDS.includes(message.author.id)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('⛔ Seul le propriétaire du bot peut retirer un buyer.')
      ]});
    }

    const user = message.mentions.users.first();
    if (!user) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Mentionne un utilisateur. Ex: `+delbuy @user`')
    ]});

    const cfg = getGuildConfig(message.guild.id);

    if (!cfg.managers.includes(user.id)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFFA500).setDescription(`⚠️ ${user} n'est pas buyer.`)
      ]});
    }

    cfg.managers = cfg.managers.filter(id => id !== user.id);
    saveGuildConfig(message.guild.id, cfg);

    return message.channel.send({ embeds: [
      new EmbedBuilder()
        .setColor(0xFF4444)
        .setTitle('🗑️ Buyer retiré')
        .setDescription(`${user} n'est plus buyer.`)
        .setFooter({ text: `Par ${message.author.tag}` })
        .setTimestamp()
    ]});
  }
};


