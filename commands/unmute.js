import { EmbedBuilder } from 'discord.js';

export default {
  name: 'unmute',
  async execute(message, args) {
    // +unmute all
    if ((args[0] || '').toLowerCase() === 'all') {
      const timedOut = message.guild.members.cache.filter(m =>
        m.communicationDisabledUntilTimestamp && m.communicationDisabledUntilTimestamp > Date.now()
      );

      if (!timedOut.size) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF).setDescription('✅ Aucun membre en timeout.')
      ]});

      for (const [, m] of timedOut) {
        await m.timeout(null).catch(() => {});
      }

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('🔊 Tous les membres unmute')
          .setDescription(`${timedOut.size} membre(s) ont été unmute.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +unmute @membre
    const member = message.mentions.members.first();
    if (!member) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+unmute @membre` ou `+unmute all`')
    ]});

    await member.timeout(null);

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setDescription(`🔊 ${member} a été unmute.`)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};


