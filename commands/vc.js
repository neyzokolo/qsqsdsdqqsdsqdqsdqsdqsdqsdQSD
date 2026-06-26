import { EmbedBuilder, ChannelType } from 'discord.js';

export default {
  name: 'vc',
  async execute(message) {
    const guild = message.guild;
    const voiceChannels = guild.channels.cache.filter(c =>
      c.type === ChannelType.GuildVoice || c.type === ChannelType.GuildStageVoice
    );

    const occupied = voiceChannels.filter(c => c.members.size > 0);
    const totalInVoice = voiceChannels.reduce((acc, c) => acc + c.members.size, 0);
    const muted = voiceChannels.reduce((acc, c) => acc + c.members.filter(m => m.voice.selfMute || m.voice.serverMute).size, 0);
    const deafened = voiceChannels.reduce((acc, c) => acc + c.members.filter(m => m.voice.selfDeaf || m.voice.serverDeaf).size, 0);
    const streaming = voiceChannels.reduce((acc, c) => acc + c.members.filter(m => m.voice.streaming).size, 0);
    const video = voiceChannels.reduce((acc, c) => acc + c.members.filter(m => m.voice.selfVideo).size, 0);

    const channelLines = occupied.map(c =>
      `**${c.name}** — ${c.members.size} membre(s): ${c.members.map(m => m.user.username).join(', ')}`
    ).join('\n') || 'Aucun salon vocal occupé.';

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle(`🔊 Statistiques vocales — ${guild.name}`)
        .addFields(
          { name: '📊 Global', value: `👥 **${totalInVoice}** membre(s) en vocal\n🔊 **${occupied.size}**/${voiceChannels.size} salons occupés`, inline: false },
          { name: '🎙️ États', value: `🔇 ${muted} muet(s)\n🔕 ${deafened} sourd(s)\n📺 ${streaming} en stream\n📷 ${video} en vidéo`, inline: false },
          { name: '📋 Salons occupés', value: channelLines.slice(0, 1024), inline: false },
        )
        .setFooter({ text: `Demandé par ${message.author.tag}` })
        .setTimestamp()
    ]});
  }
};
