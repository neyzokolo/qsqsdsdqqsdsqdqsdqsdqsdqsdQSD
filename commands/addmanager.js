import { EmbedBuilder } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

const ADMIN_IDS = [ '1332072417878737062'];

export default {
  name: 'addbuy',
  async execute(message) {
    if (!ADMIN_IDS.includes(message.author.id)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('⛔ Seul le propriétaire du bot peut ajouter un buyer.')
      ]});
    }

    const user = message.mentions.users.first();
    if (!user) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Mentionne un utilisateur. Ex: `+addbuy @user`')
    ]});

    const cfg = getGuildConfig(message.guild.id);

    if (cfg.managers.includes(user.id)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFFA500).setDescription(`⚠️ ${user} est déjà buyer.`)
      ]});
    }

    cfg.managers.push(user.id);
    saveGuildConfig(message.guild.id, cfg);

    return message.channel.send({ embeds: [
      new EmbedBuilder()
        .setColor(0x2B5CFF)
        .setTitle('👑 Buyer ajouté')
        .setDescription(`${user} peut maintenant gérer la whitelist.`)
        .setFooter({ text: `Par ${message.author.tag}` })
        .setTimestamp()
    ]});
  }
};


