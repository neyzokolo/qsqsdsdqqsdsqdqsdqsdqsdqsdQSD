import { EmbedBuilder } from 'discord.js';

export default {
  name: 'banner',
  async execute(message, args, client) {
    const target = message.mentions.users.first()
      || (args[0] ? await client.users.fetch(args[0]).catch(() => null) : null)
      || message.author;

    // Fetch complet pour avoir la bannière
    const user = await client.users.fetch(target.id, { force: true }).catch(() => null);
    if (!user) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Utilisateur introuvable.')
    ]});

    const bannerURL = user.bannerURL({ size: 4096, extension: 'png' });

    if (!bannerURL) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF9900)
        .setDescription(`⚠️ **${user.tag}** n'a pas de bannière.`)
    ]});

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(user.accentColor || 0x2B5CFF)
        .setTitle(`🖼️ Bannière de ${user.tag}`)
        .setImage(bannerURL)
        .setFooter({ text: `ID: ${user.id}` })
    ]});
  }
};
