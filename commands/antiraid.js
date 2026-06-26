import { EmbedBuilder } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'antiraid',
  async execute(message, args) {
    if (!message.member.permissions.has('Administrator')) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission administrateur requise.')
    ]});

    const mode = (args[0] || '').toLowerCase();
    const cfg = getGuildConfig(message.guild.id);

    if (mode === 'off') {
      cfg.antiraid.enabled = false;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF).setDescription('✅ Anti-raid désactivé.')
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (mode === 'on') {
      const joinLimit = Number(args[1] || 5);
      const intervalSeconds = Number(args[2] || 10);
      const action = (args[3] || 'notify').toLowerCase();

      cfg.antiraid.enabled = true;
      cfg.antiraid.joinLimit = joinLimit;
      cfg.antiraid.intervalSeconds = intervalSeconds;
      cfg.antiraid.action = action;
      saveGuildConfig(message.guild.id, cfg);

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('🛡️ Anti-raid activé')
          .addFields(
            { name: 'Joins max', value: `${joinLimit}`, inline: true },
            { name: 'Intervalle', value: `${intervalSeconds}s`, inline: true },
            { name: 'Action', value: action, inline: true }
          )
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+antiraid on 5 10 notify` ou `+antiraid off`')
    ]});
  }
};


