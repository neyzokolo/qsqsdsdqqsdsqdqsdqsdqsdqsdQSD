import { EmbedBuilder } from 'discord.js';
import { getGuildConfig } from '../utils/store.js';
import { sendLog } from '../utils/logger.js';

async function updateCounters(guild) {
  const cfg = getGuildConfig(guild.id);
  if (!cfg.counters?.length) return;
  await guild.members.fetch().catch(() => {});
  for (const counter of cfg.counters) {
    const ch = guild.channels.cache.get(counter.channelId);
    if (!ch) continue;
    let value;
    if (counter.type === 'members') value = guild.memberCount;
    else if (counter.type === 'humans') value = guild.members.cache.filter(m => !m.user.bot).size;
    else if (counter.type === 'bots') value = guild.members.cache.filter(m => m.user.bot).size;
    const labels = { members: '👥 Membres', humans: '👤 Humains', bots: '🤖 Bots' };
    await ch.setName(`${labels[counter.type]}: ${value}`).catch(() => {});
  }
}

export default {
  name: 'guildMemberRemove',
  async execute(member) {
    const cfg = getGuildConfig(member.guild.id);

    // 📤 Leave embed
    if (cfg.leaveEmbed?.enabled && cfg.leaveEmbed?.channelId) {
      const ch = member.guild.channels.cache.get(cfg.leaveEmbed.channelId);
      if (ch) {
        const replace = (str) => str
          ?.replace(/{user}/g, `<@${member.id}>`)
          ?.replace(/{username}/g, member.user.username)
          ?.replace(/{server}/g, member.guild.name)
          ?.replace(/{membercount}/g, `${member.guild.memberCount}`);
        const { EmbedBuilder: EB } = await import('discord.js');
        const embed = new EB().setColor(cfg.leaveEmbed.color || 0xFF0000);
        if (cfg.leaveEmbed.title) embed.setTitle(replace(cfg.leaveEmbed.title));
        if (cfg.leaveEmbed.description) embed.setDescription(replace(cfg.leaveEmbed.description));
        if (cfg.leaveEmbed.footer) embed.setFooter({ text: replace(cfg.leaveEmbed.footer) });
        if (cfg.leaveEmbed.thumbnail) embed.setThumbnail(member.user.displayAvatarURL({ size: 256 }));
        embed.setTimestamp();
        await ch.send({ embeds: [embed] }).catch(() => {});
      }
    }

    // 👻 Ghostjoin — détecte les membres qui quittent rapidement
    if (cfg.ghostjoin?.enabled && global.ghostJoinTracker) {
      const key = `${member.guild.id}_${member.id}`;
      const joinedAt = global.ghostJoinTracker[key];
      if (joinedAt) {
        const elapsed = (Date.now() - joinedAt) / 1000;
        const threshold = cfg.ghostjoin.threshold || 30;
        if (elapsed <= threshold) {
          for (const channelId of cfg.ghostjoin.channelIds || []) {
            const ch = member.guild.channels.cache.get(channelId);
            if (ch) {
              const msg = await ch.send({
                content: `<@${member.id}>`,
                embeds: [
                  new EmbedBuilder().setColor(0xFF9900)
                    .setTitle('👻 Ghostjoin détecté')
                    .setDescription(`**${member.user.tag}** (<@${member.id}>) a rejoint et quitté en **${elapsed.toFixed(1)}s**.`)
                    .setThumbnail(member.user.displayAvatarURL())
                    .setTimestamp()
                ]
              }).catch(() => null);
              if (msg) setTimeout(() => msg.delete().catch(() => {}), 5000);
            }
          }
        }
        delete global.ghostJoinTracker[key];
      }
    }

    // Mise à jour compteurs
    await updateCounters(member.guild);

    const roles = member.roles.cache
      .filter(r => r.id !== member.guild.id)
      .map(r => `<@&${r.id}>`)
      .join(', ') || 'Aucun';

    await sendLog(
      member.guild, 'joinleave',
      '📤 Membre parti',
      `**Membre:** ${member.user.tag} (<@${member.id}>)\n**Rôles:** ${roles}\n**Membres:** ${member.guild.memberCount}`
    );
  }
};
