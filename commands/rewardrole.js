import { EmbedBuilder } from 'discord.js';
import { getGuildConfig } from '../utils/store.js';

export default {
  name: 'rewardrole',
  async execute(message) {
    const cfg = getGuildConfig(message.guild.id);
    const rewards = cfg.rewardRoles || [];

    if (!rewards.length) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF9900)
        .setDescription('⚠️ Aucun reward role configuré.\nUtilise `+rrcreate @rôle <nombre>` pour en créer un.')
    ]});

    const lines = rewards.map((r, i) => {
      const role = message.guild.roles.cache.get(r.roleId);
      return `\`${i + 1}\` ${role ? `${role}` : `<@&${r.roleId}>`} — **${r.invites}** invitation(s) requise(s)`;
    }).join('\n');

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle('🎁 Reward Roles')
        .setDescription(lines)
        .setFooter({ text: `${rewards.length} reward role(s)` })
        .setTimestamp()
    ]});
  }
};
