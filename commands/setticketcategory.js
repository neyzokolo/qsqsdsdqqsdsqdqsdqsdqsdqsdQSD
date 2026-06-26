import { EmbedBuilder } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'setticketcategory',
  async execute(message, args) {
    if (!message.member.permissions.has('Administrator')) {
      return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('❌ Permission administrateur requise.')] });
    }

    const categoryId = args[0];
    if (!categoryId) return message.channel.send('❌ Mets l\'ID de la catégorie.');

    const category = message.guild.channels.cache.get(categoryId);
    if (!category || category.type !== 4) {
      return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('❌ Catégorie introuvable.')] });
    }

    const cfg = getGuildConfig(message.guild.id);
    cfg.ticket.categoryId = category.id;
    saveGuildConfig(message.guild.id, cfg);

    await message.channel.send(`✅ Catégorie ticket définie sur **${category.name}**.`);
  }
};


