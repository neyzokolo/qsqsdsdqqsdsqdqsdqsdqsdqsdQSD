import { EmbedBuilder } from 'discord.js';

export default {
  name: 'serverinfo',
  async execute(message) {
    const guild = message.guild;
    await guild.members.fetch().catch(() => {});

    const owner = await guild.fetchOwner().catch(() => null);
    const humans = guild.members.cache.filter(m => !m.user.bot).size;
    const bots = guild.members.cache.filter(m => m.user.bot).size;
    const boosters = guild.members.cache.filter(m => m.premiumSince).size;
    const textChannels = guild.channels.cache.filter(c => c.isTextBased() && !c.isThread()).size;
    const voiceChannels = guild.channels.cache.filter(c => c.isVoiceBased()).size;
    const categories = guild.channels.cache.filter(c => c.type === 4).size;
    const roles = guild.roles.cache.size - 1;
    const emojis = guild.emojis.cache.size;
    const stickers = guild.stickers.cache.size;

    const verificationLevels = { 0: 'Aucune', 1: 'Faible', 2: 'Moyenne', 3: 'Élevée', 4: 'Très élevée' };

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle(`📊 ${guild.name}`)
        .setThumbnail(guild.iconURL({ size: 256 }))
        .setImage(guild.bannerURL({ size: 1024 }) || null)
        .addFields(
          { name: '👑 Propriétaire', value: owner ? `${owner.user.tag}` : 'Inconnu', inline: true },
          { name: '🆔 ID', value: `\`${guild.id}\``, inline: true },
          { name: '📅 Créé le', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:F>`, inline: true },
          { name: '👥 Membres', value: `${guild.memberCount} total\n👤 ${humans} humains\n🤖 ${bots} bots`, inline: true },
          { name: '💎 Boosts', value: `${guild.premiumSubscriptionCount || 0} boosts\nNiveau ${guild.premiumTier}\n${boosters} boosters`, inline: true },
          { name: '📁 Salons', value: `💬 ${textChannels} textuels\n🔊 ${voiceChannels} vocaux\n📂 ${categories} catégories`, inline: true },
          { name: '🎭 Rôles', value: `${roles}`, inline: true },
          { name: '😀 Emojis', value: `${emojis}`, inline: true },
          { name: '🎨 Stickers', value: `${stickers}`, inline: true },
          { name: '🔒 Vérification', value: verificationLevels[guild.verificationLevel] || 'Inconnue', inline: true },
          { name: '🌍 Région', value: guild.preferredLocale || 'N/A', inline: true },
          { name: '📢 Salon système', value: guild.systemChannel ? `${guild.systemChannel}` : 'Aucun', inline: true },
        )
        .setFooter({ text: `Demandé par ${message.author.tag}` })
        .setTimestamp()
    ]});
  }
};
