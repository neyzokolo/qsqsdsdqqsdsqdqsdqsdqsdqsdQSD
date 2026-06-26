import { EmbedBuilder } from 'discord.js';

const tempRoles = new Map(); // guildId-userId-roleId -> timeout

function parseDuration(str) {
  const val = parseInt(str);
  if (isNaN(val)) return null;
  if (str.endsWith('j')) return val * 86400000;
  if (str.endsWith('h')) return val * 3600000;
  if (str.endsWith('m')) return val * 60000;
  return null;
}

export default {
  name: 'temprole',
  async execute(message, args) {

    // +temprole list
    if ((args[0] || '').toLowerCase() === 'list') {
      if (!tempRoles.size) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF).setDescription('✅ Aucun rôle temporaire actif.')
      ]});

      const list = [...tempRoles.entries()]
        .filter(([key]) => key.startsWith(message.guild.id))
        .map(([key, data]) => {
          const [, userId, roleId] = key.split('-');
          return `• <@${userId}> — <@&${roleId}> — expire <t:${Math.floor(data.expiresAt / 1000)}:R>`;
        });

      if (!list.length) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF).setDescription('✅ Aucun rôle temporaire actif sur ce serveur.')
      ]});

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle(`⏱️ Rôles temporaires (${list.length})`)
          .setDescription(list.join('\n'))
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +temprole @membre @role <durée>
    const member = message.mentions.members.first();
    const role = message.mentions.roles.first();
    const durStr = args.find(a => /^\d+[jhmJHM]$/.test(a));

    if (!member || !role || !durStr) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription('❌ Usage: `+temprole @membre @role <durée>` (ex: `1h`, `30m`, `2j`)\nOu `+temprole list` pour voir les rôles temporaires actifs')
    ]});

    const ms = parseDuration(durStr);
    if (!ms) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Durée invalide. Exemples: `30m`, `2h`, `1j`')
    ]});

    await member.roles.add(role);

    const expiresAt = Date.now() + ms;
    const key = `${message.guild.id}-${member.id}-${role.id}`;

    // Annule un éventuel timer existant
    if (tempRoles.has(key)) clearTimeout(tempRoles.get(key).timeout);

    const timeout = setTimeout(async () => {
      try {
        await member.roles.remove(role);
        tempRoles.delete(key);
      } catch {}
    }, ms);

    tempRoles.set(key, { timeout, expiresAt });

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle('⏱️ Rôle temporaire ajouté')
        .addFields(
          { name: 'Membre', value: `${member}`, inline: true },
          { name: 'Rôle', value: `${role}`, inline: true },
          { name: 'Durée', value: durStr, inline: true },
          { name: 'Expire', value: `<t:${Math.floor(expiresAt / 1000)}:R>`, inline: false }
        )
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};


