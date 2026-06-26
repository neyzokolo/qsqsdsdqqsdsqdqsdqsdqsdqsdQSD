import { PermissionFlagsBits, EmbedBuilder } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'prefix',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission administrateur requise.')
      ]});
    }

    const newPrefix = args[0];
    if (!newPrefix) {
      const cfg = getGuildConfig(message.guild.id);
      const current = cfg.prefix || '+';
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setDescription(`Préfixe actuel : \`${current}\`\nUsage : \`+prefix <nouveau_préfixe>\``)
      ]});
    }

    if (newPrefix.length > 5) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Le préfixe ne peut pas dépasser 5 caractères.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    cfg.prefix = newPrefix;
    saveGuildConfig(message.guild.id, cfg);

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle('⚙️ Préfixe modifié')
        .setDescription(`Le préfixe est maintenant \`${newPrefix}\``)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
