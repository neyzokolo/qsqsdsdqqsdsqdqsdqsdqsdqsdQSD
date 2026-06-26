import { EmbedBuilder } from 'discord.js';
import { getSanctions } from '../utils/store.js';

export default {
  name: 'stats',
  async execute(message, args, client) {
    const guild = message.guild;
    await guild.members.fetch().catch(() => {});

    const humans = guild.members.cache.filter(m => !m.user.bot).size;
    const bots = guild.members.cache.filter(m => m.user.bot).size;
    const online = guild.members.cache.filter(m => m.presence?.status === 'online').size;
    const idle = guild.members.cache.filter(m => m.presence?.status === 'idle').size;
    const dnd = guild.members.cache.filter(m => m.presence?.status === 'dnd').size;
    const offline = guild.members.cache.filter(m => !m.presence || m.presence.status === 'offline').size;
    const boosters = guild.members.cache.filter(m => m.premiumSince).size;

    const textChannels = guild.channels.cache.filter(c => c.isTextBased() && !c.isThread()).size;
    const voiceChannels = guild.channels.cache.filter(c => c.isVoiceBased()).size;
    const threads = guild.channels.cache.filter(c => c.isThread()).size;

    const sanctions = getSanctions(guild.id);
    const totalSanctions = Object.values(sanctions).reduce((acc, arr) => acc + arr.length, 0);

    const uptime = process.uptime();
    const days = Math.floor(uptime / 86400);
    const hours = Math.floor((uptime % 86400) / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle(`📊 Statistiques — ${guild.name}`)
        .setThumbnail(guild.iconURL({ size: 256 }))
        .addFields(
          { name: '👥 Membres', value: `**${guild.memberCount}** total\n👤 ${humans} humains • 🤖 ${bots} bots`, inline: true },
          { name: '🟢 Présences', value: `🟢 ${online} en ligne\n🌙 ${idle} inactif\n🔴 ${dnd} dnd\n⚫ ${offline} hors ligne`, inline: true },
          { name: '💎 Boosts', value: `**${guild.premiumSubscriptionCount || 0}** boosts\nNiveau **${guild.premiumTier}**\n${boosters} boosters`, inline: true },
          { name: '📁 Salons', value: `💬 ${textChannels} textuels\n🔊 ${voiceChannels} vocaux\n🧵 ${threads} threads`, inline: true },
          { name: '🎭 Rôles', value: `**${guild.roles.cache.size - 1}**`, inline: true },
          { name: '😀 Emojis', value: `**${guild.emojis.cache.size}**`, inline: true },
          { name: '⚖️ Sanctions', value: `**${totalSanctions}** au total`, inline: true },
          { name: '⏱️ Uptime bot', value: `${days}j ${hours}h ${minutes}m`, inline: true },
          { name: '🏓 Latence', value: `${client.ws.ping}ms`, inline: true },
        )
        .setFooter({ text: `Demandé par ${message.author.tag}` })
        .setTimestamp()
    ]});
  }
};
