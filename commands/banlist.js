import { EmbedBuilder } from 'discord.js';

export default {
  name: 'banlist',
  async execute(message) {
    const bans = await message.guild.bans.fetch();

    if (!bans.size) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF).setDescription('✅ Aucun membre banni.')
    ]});

    const list = bans.map(b => `• **${b.user.tag}** (\`${b.user.id}\`) — ${b.reason || 'Aucune raison'}`);

    // Découpe en pages de 10 si trop long
    const chunks = [];
    for (let i = 0; i < list.length; i += 10) {
      chunks.push(list.slice(i, i + 10).join('\n'));
    }

    return message.channel.send({ embeds: [
      new EmbedBuilder()
        .setColor(0x2B5CFF)
        .setTitle(`🔨 Liste des bannis (${bans.size})`)
        .setDescription(chunks[0])
        .setFooter({ text: `Par ${message.author.tag}${chunks.length > 1 ? ` • Page 1/${chunks.length}` : ''}` })
        .setTimestamp()
    ]});
  }
};


