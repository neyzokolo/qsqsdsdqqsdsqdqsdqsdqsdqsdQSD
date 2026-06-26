import { getGuildConfig } from '../utils/store.js';
import { sendLog } from '../utils/logger.js';

if (!global.prevNames) global.prevNames = {};

export default {
  name: 'guildMemberUpdate',
  async execute(oldMember, newMember) {
    const cfg = getGuildConfig(newMember.guild.id);

    // 📝 Tracking pseudo
    const oldNick = oldMember.nickname || oldMember.user.username;
    const newNick = newMember.nickname || newMember.user.username;
    if (oldNick !== newNick) {
      if (!global.prevNames[newMember.id]) global.prevNames[newMember.id] = [];
      global.prevNames[newMember.id].unshift({ name: oldNick, changedAt: Date.now() });
      if (global.prevNames[newMember.id].length > 10) global.prevNames[newMember.id].pop();
    }

    // Rôles ajoutés
    const addedRoles = newMember.roles.cache.filter(r => !oldMember.roles.cache.has(r.id));
    for (const [, role] of addedRoles) {
      if (cfg.soutienNoLog && cfg.supportRoles?.includes(role.id)) continue;
      await sendLog(
        newMember.guild, 'role',
        '➕ Rôle ajouté',
        `**Membre:** ${newMember.user.tag} (<@${newMember.id}>)\n**Rôle:** ${role}`
      );
    }

    // Rôles retirés
    const removedRoles = oldMember.roles.cache.filter(r => !newMember.roles.cache.has(r.id));
    for (const [, role] of removedRoles) {
      if (cfg.soutienNoLog && cfg.supportRoles?.includes(role.id)) continue;
      await sendLog(
        newMember.guild, 'role',
        '➖ Rôle retiré',
        `**Membre:** ${newMember.user.tag} (<@${newMember.id}>)\n**Rôle:** ${role}`
      );
    }

    // Boost
    const wasBosting = oldMember.premiumSince;
    const isBosting = newMember.premiumSince;

    if (!wasBosting && isBosting) {
      const boostChannel = newMember.guild.channels.cache.get(cfg.logs?.boost);
      if (boostChannel) {
        const { EmbedBuilder } = await import('discord.js');
        await boostChannel.send({ embeds: [
          new EmbedBuilder()
            .setColor(0xFF73FA)
            .setDescription(`<@${newMember.id}> vient de boost le serveur 🚀`)
            .setThumbnail(newMember.user.displayAvatarURL())
            .setTimestamp()
        ]});
      }
    }

    if (wasBosting && !isBosting) {
      const boostChannel = newMember.guild.channels.cache.get(cfg.logs?.boost);
      if (boostChannel) {
        const { EmbedBuilder } = await import('discord.js');
        await boostChannel.send({ embeds: [
          new EmbedBuilder()
            .setColor(0x808080)
            .setDescription(`<@${newMember.id}> a cessé de booster le serveur`)
            .setThumbnail(newMember.user.displayAvatarURL())
            .setTimestamp()
        ]});
      }
    }
  }
};
