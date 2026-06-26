import { EmbedBuilder } from 'discord.js';

export default {
  name: 'lookup',
  async execute(message, args, client) {
    const user = message.mentions.users.first()
      || (args[0] ? await client.users.fetch(args[0], { force: true }).catch(() => null) : null)
      || message.author;

    const member = message.guild.members.cache.get(user.id)
      || await message.guild.members.fetch(user.id).catch(() => null);

    const isBanned = await message.guild.bans.fetch(user.id).catch(() => null);

    const flags = user.flags?.toArray() || [];
    const badgeMap = {
      Staff: '👨‍💼 Staff Discord',
      Partner: '🤝 Partenaire',
      Hypesquad: '🏠 HypeSquad Events',
      BugHunterLevel1: '🐛 Bug Hunter',
      BugHunterLevel2: '🐛 Bug Hunter Gold',
      HypeSquadOnlineHouse1: '🏠 Bravery',
      HypeSquadOnlineHouse2: '🏠 Brilliance',
      HypeSquadOnlineHouse3: '🏠 Balance',
      PremiumEarlySupporter: '⭐ Early Supporter',
      VerifiedDeveloper: '🤖 Développeur vérifié',
      CertifiedModerator: '🛡️ Modérateur certifié',
      ActiveDeveloper: '💻 Développeur actif',
    };
    const badges = flags.map(f => badgeMap[f]).filter(Boolean).join('\n') || 'Aucun';

    const embed = new EmbedBuilder()
      .setColor(0x2B5CFF)
      .setTitle(`🔍 ${user.tag}`)
      .setThumbnail(user.displayAvatarURL({ size: 256 }))
      .addFields(
        { name: '🆔 ID', value: `\`${user.id}\``, inline: true },
        { name: '🤖 Bot', value: user.bot ? '✅ Oui' : '❌ Non', inline: true },
        { name: '📅 Compte créé', value: `<t:${Math.floor(user.createdTimestamp / 1000)}:F>\n(<t:${Math.floor(user.createdTimestamp / 1000)}:R>)`, inline: false },
        { name: '🏅 Badges', value: badges, inline: false },
      );

    if (member) {
      embed.addFields(
        { name: '📥 A rejoint le serveur', value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:F>\n(<t:${Math.floor(member.joinedTimestamp / 1000)}:R>)`, inline: false },
        { name: '🎭 Rôles', value: member.roles.cache.filter(r => r.id !== message.guild.roles.everyone.id).map(r => `${r}`).join(', ') || 'Aucun', inline: false },
        { name: '💎 Booster', value: member.premiumSince ? `Depuis <t:${Math.floor(member.premiumSince / 1000)}:R>` : '❌ Non', inline: true },
        { name: '🔇 Timeout', value: member.communicationDisabledUntil ? `Jusqu'à <t:${Math.floor(member.communicationDisabledUntil / 1000)}:R>` : '❌ Non', inline: true },
      );
    } else {
      embed.addFields({ name: '📍 Présence', value: '❌ Pas dans ce serveur', inline: true });
    }

    if (isBanned) {
      embed.addFields({ name: '🔨 Banni', value: `✅ Oui — *${isBanned.reason || 'Aucune raison'}*`, inline: false });
    }

    embed.setFooter({ text: `Demandé par ${message.author.tag}` }).setTimestamp();

    return message.channel.send({ embeds: [embed] });
  }
};
