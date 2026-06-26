export default {
  name: 'ready',
  once: true,
  async execute(client) {
    console.log(`✅ ${client.user.tag} connecté avec le prefix ${client.prefix || '+'}`);

    // 📨 Initialise le cache des invites pour tous les serveurs
    if (!global.inviteCache) global.inviteCache = {};
    
    for (const guild of client.guilds.cache.values()) {
      try {
        const invites = await guild.invites.fetch().catch(() => null);
        if (invites) {
          global.inviteCache[guild.id] = new Map(invites.map(inv => [inv.code, inv.uses]));
          console.log(`📨 Cache d'invites initialisé pour ${guild.name} (${invites.size} invitations)`);
        }
      } catch (err) {
        console.warn(`⚠️ Impossible de charger les invites pour ${guild.name}:`, err.message);
      }
    }
  }
};
