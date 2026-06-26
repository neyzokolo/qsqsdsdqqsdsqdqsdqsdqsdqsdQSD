import { EmbedBuilder } from 'discord.js';

export default {
  name: 'lrm',
  async execute(message, args) {
    const role = message.mentions.roles.first() || message.guild.roles.cache.get(args[0]);
    if (!role) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Mentionne un **rôle** ou fournis son ID.\n**Usage:** `+lrm @rôle`\n⚠️ Tu dois mentionner un rôle, pas un membre.')
    ]});

    await message.guild.members.fetch().catch(() => {});
    const members = message.guild.members.cache.filter(m => m.roles.cache.has(role.id));

    if (!members.size) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF9900).setDescription(`⚠️ Aucun membre n'a le rôle ${role}.`)
    ]});

    const list = [...members.values()].map(m => `• ${m.user.tag}`);
    const perPage = 30;
    const page = list.slice(0, perPage);
    const extra = list.length > perPage ? `\n*...et ${list.length - perPage} autres*` : '';

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(role.color || 0x2B5CFF)
        .setTitle(`👥 Membres avec le rôle ${role.name}`)
        .setDescription(page.join('\n') + extra)
        .setFooter({ text: `${members.size} membre(s)` })
        .setTimestamp()
    ]});
  }
};
