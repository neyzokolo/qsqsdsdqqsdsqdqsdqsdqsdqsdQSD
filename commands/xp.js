import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getUserData, readLeveling, writeLeveling, getXpNeeded } from '../utils/leveling.js';

export default {
  name: 'xp',
  async execute(message, args, client) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Administrateur" requise.')
      ]});
    }

    const sub = (args[0] || '').toLowerCase();

    // +xp add <nombre> <membre>
    if (sub === 'add') {
      const amount = parseInt(args[1]);
      const user = message.mentions.users.first() || (args[2] ? await client.users.fetch(args[2]).catch(() => null) : null);
      if (!amount || amount < 1 || !user) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+xp add <nombre> @membre`')
      ]});

      const data = readLeveling();
      if (!data[message.guild.id]) data[message.guild.id] = {};
      if (!data[message.guild.id][user.id]) data[message.guild.id][user.id] = { xp: 0, level: 0, totalXp: 0 };
      data[message.guild.id][user.id].xp += amount;
      data[message.guild.id][user.id].totalXp = (data[message.guild.id][user.id].totalXp || 0) + amount;
      // Level up check
      while (data[message.guild.id][user.id].xp >= getXpNeeded(data[message.guild.id][user.id].level)) {
        data[message.guild.id][user.id].xp -= getXpNeeded(data[message.guild.id][user.id].level);
        data[message.guild.id][user.id].level++;
      }
      writeLeveling(data);
      const d = data[message.guild.id][user.id];
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription(`✅ **+${amount} XP** ajouté à **${user.tag}** — Niveau **${d.level}** | **${d.xp}** XP`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +xp remove <nombre> <membre>
    if (sub === 'remove') {
      const amount = parseInt(args[1]);
      const user = message.mentions.users.first() || (args[2] ? await client.users.fetch(args[2]).catch(() => null) : null);
      if (!amount || amount < 1 || !user) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+xp remove <nombre> @membre`')
      ]});

      const data = readLeveling();
      if (!data[message.guild.id]?.[user.id]) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF9900).setDescription(`⚠️ **${user.tag}** n'a pas de données XP.`)
      ]});

      const u = data[message.guild.id][user.id];
      u.xp = Math.max(0, u.xp - amount);
      u.totalXp = Math.max(0, (u.totalXp || 0) - amount);
      writeLeveling(data);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF4444)
          .setDescription(`✅ **-${amount} XP** retiré à **${user.tag}** — Niveau **${u.level}** | **${u.xp}** XP`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +xp reset <membre>
    if (sub === 'reset') {
      const user = message.mentions.users.first() || (args[1] ? await client.users.fetch(args[1]).catch(() => null) : null);
      if (!user) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+xp reset @membre`')
      ]});

      const data = readLeveling();
      if (data[message.guild.id]) delete data[message.guild.id][user.id];
      writeLeveling(data);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription(`✅ XP de **${user.tag}** remis à zéro.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +xp resetall
    if (sub === 'resetall') {
      const data = readLeveling();
      data[message.guild.id] = {};
      writeLeveling(data);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription('✅ XP de tous les membres remis à zéro.')
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription('❌ Usage:\n`+xp add <nombre> @membre`\n`+xp remove <nombre> @membre`\n`+xp reset @membre`\n`+xp resetall`')
    ]});
  }
};
