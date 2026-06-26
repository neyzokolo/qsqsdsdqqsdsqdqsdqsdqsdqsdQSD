import { EmbedBuilder } from 'discord.js';

const ADMIN_IDS = ['1400111418358894646', '1493687984862789642', '1332072417878737062'];

export default {
  name: 'serverlist',
  async execute(message, args, client) {
    // Vérifie si l'utilisateur est buyer ou admin hardcodé
    const isBuyer = global.buyers?.includes(message.author.id);
    const isHardcodedAdmin = ADMIN_IDS.includes(message.author.id);

    if (!isBuyer && !isHardcodedAdmin) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('⛔ Permission refusée.')
      ]});
    }

    const guilds = [...client.guilds.cache.values()].sort((a, b) => b.memberCount - a.memberCount);

    if (!guilds.length) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF9900).setDescription('⚠️ Le bot n\'est sur aucun serveur.')
    ]});

    // Découpe en pages de 20 serveurs
    const page = Math.max(1, parseInt(args[0]) || 1);
    const perPage = 20;
    const totalPages = Math.ceil(guilds.length / perPage);
    const slice = guilds.slice((page - 1) * perPage, page * perPage);

    const lines = slice.map((g, i) => {
      const num = (page - 1) * perPage + i + 1;
      return `\`${String(num).padStart(2, '0')}\` **${g.name}** — \`${g.id}\` — 👥 ${g.memberCount}`;
    }).join('\n');

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle('🌐 Liste des serveurs')
        .setDescription(lines)
        .setFooter({ text: `${guilds.length} serveur(s) au total • Page ${page}/${totalPages} • +serverlist <page>` })
        .setTimestamp()
    ]});
  }
};
