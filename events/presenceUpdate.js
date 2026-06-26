import { getGuildConfig } from '../utils/store.js';
import { sendLog } from '../utils/logger.js';

function extractPresenceText(presence) {
  if (!presence?.activities?.length) return '';

  return presence.activities
    .map(activity => `${activity.name || ''} ${activity.state || ''} ${activity.details || ''}`)
    .join(' ')
    .toLowerCase();
}

export default {
  name: 'presenceUpdate',
  async execute(oldPresence, newPresence) {
    try {
      const presence = newPresence || oldPresence;
      const member = presence?.member;
      if (!member || !member.guild) return;

      const cfg = getGuildConfig(member.guild.id);
      if (!Array.isArray(cfg.supportRoles) || !cfg.supportRoles.length) return;

      const keyword = (cfg.supportConfig?.keyword || '.gg/goldshop').toLowerCase();

      const oldText = extractPresenceText(oldPresence);
      const newText = extractPresenceText(newPresence);

      const hadKeyword = oldText.includes(keyword);
      const hasKeyword = newText.includes(keyword);

      for (const roleId of cfg.supportRoles) {
        const role = member.guild.roles.cache.get(roleId);
        if (!role) continue;

        const alreadyHasRole = member.roles.cache.has(roleId);

        if (hasKeyword && !alreadyHasRole) {
          await member.roles.add(roleId, `Statut contient ${keyword}`).catch(err => {
            console.error(`[PRESENCE] Erreur ajout rôle soutien:`, err.message);
          });

          if (!cfg.soutienNoLog) {
            await sendLog(
              member.guild,
              'role',
              '💎 Soutien ajouté',
              `${member.user.tag} a reçu ${role} grâce au statut \`${keyword}\`.`
            );
          }
        }

        if (!hasKeyword && hadKeyword && alreadyHasRole) {
          await member.roles.remove(roleId, `Statut ne contient plus ${keyword}`);

          if (!cfg.soutienNoLog) {
            await sendLog(
              member.guild,
              'role',
              '💎 Soutien retiré',
              `${member.user.tag} a perdu ${role} car le statut \`${keyword}\` a été retiré.`
            );
          }
        }
      }
    } catch (err) {
      console.error('Erreur presenceUpdate soutien:', err);
    }
  }
};
