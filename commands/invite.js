import { EmbedBuilder } from 'discord.js';

const ADMIN_IDS = ['1400111418358894646', '1493687984862789642', '1332072417878737062'];

export default {
  name: 'invite',
  async execute(message, args, client) {
    // Vérifie si l'utilisateur est buyer ou admin hardcodé
    const isBuyer = global.buyers?.includes(message.author.id);
    const isHardcodedAdmin = ADMIN_IDS.includes(message.author.id);

    if (!isBuyer && !isHardcodedAdmin) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('⛔ Permission refusée.')
      ]});
    }

    const num = parseInt(args[0]);
    const guilds = [...client.guilds.cache.values()];

    // Sans argument → affiche la liste
    if (!args[0]) {
      const list = guilds.map((g, i) =>
        `\`${i + 1}\` **${g.name}** — \`${g.id}\` — ${g.memberCount} membres`
      ).join('\n') || 'Aucun serveur.';

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('📋 Liste des serveurs')
          .setDescription(list)
          .setFooter({ text: `${guilds.length} serveur(s) • +invite <numéro> pour créer une invitation` })
      ]});
    }

    if (!num || num < 1 || num > guilds.length) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription(`❌ Numéro invalide. Utilise \`+invite\` pour voir la liste (1-${guilds.length}).`)
      ]});
    }

    const guild = guilds[num - 1];

    // Trouve un salon textuel pour créer l'invitation
    const channel = guild.channels.cache.find(c => c.isTextBased?.() && !c.isThread?.() && c.permissionsFor(guild.members.me)?.has('CreateInstantInvite'));

    if (!channel) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Impossible de créer une invitation sur ce serveur (aucun salon accessible).')
    ]});

    const inv = await channel.createInvite({ maxAge: 0, maxUses: 1, reason: `Invitation créée par ${message.author.tag}` }).catch(() => null);

    if (!inv) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Impossible de créer l\'invitation.')
    ]});

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x57F287)
        .setTitle('✅ Invitation créée')
        .addFields(
          { name: '🏠 Serveur', value: `**${guild.name}**`, inline: true },
          { name: '👥 Membres', value: `${guild.memberCount}`, inline: true },
          { name: '🔗 Lien', value: `https://discord.gg/${inv.code}`, inline: false }
        )
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
