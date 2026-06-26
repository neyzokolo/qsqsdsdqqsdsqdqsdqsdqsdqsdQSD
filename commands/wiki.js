import { EmbedBuilder } from 'discord.js';

export default {
  name: 'wiki',
  async execute(message, args) {
    const query = args.join(' ');
    if (!query) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Précise un mot-clé.\n**Usage:** `+wiki <mot-clé>`')
    ]});

    const status = await message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF).setDescription(`🔍 Recherche de **${query}** sur Wikipédia...`)
    ]});

    try {
      // Recherche
      const searchRes = await fetch(`https://fr.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&utf8=1`);
      const searchData = await searchRes.json();
      const results = searchData.query?.search;

      if (!results?.length) {
        return status.edit({ embeds: [
          new EmbedBuilder().setColor(0xFF9900).setDescription(`⚠️ Aucun résultat pour **${query}** sur Wikipédia.`)
        ]});
      }

      const pageId = results[0].pageid;
      const title = results[0].title;

      // Contenu
      const pageRes = await fetch(`https://fr.wikipedia.org/w/api.php?action=query&pageids=${pageId}&prop=extracts|pageimages&exintro=1&explaintext=1&pithumbsize=300&format=json&utf8=1`);
      const pageData = await pageRes.json();
      const page = pageData.query?.pages?.[pageId];

      let extract = page?.extract || 'Aucune description disponible.';
      if (extract.length > 1000) extract = extract.slice(0, 1000) + '...';

      const thumbnail = page?.thumbnail?.source || null;
      const url = `https://fr.wikipedia.org/wiki/${encodeURIComponent(title)}`;

      const embed = new EmbedBuilder()
        .setColor(0x2B5CFF)
        .setTitle(`📖 ${title}`)
        .setURL(url)
        .setDescription(extract)
        .setFooter({ text: `Wikipédia • Demandé par ${message.author.tag}` })
        .setTimestamp();

      if (thumbnail) embed.setThumbnail(thumbnail);

      return status.edit({ embeds: [embed] });
    } catch {
      return status.edit({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Erreur lors de la recherche Wikipédia.')
      ]});
    }
  }
};
