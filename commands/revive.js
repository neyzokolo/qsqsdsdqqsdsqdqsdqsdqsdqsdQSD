import { EmbedBuilder } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

const ADMIN_IDS = ['1400111418358894646', '1493687984862789642', '1332072417878737062'];

export default {
  name: 'revive',
  async execute(message, args, client) {
    // Vérifie si l'utilisateur est buyer ou admin hardcodé
    const isBuyer = global.buyers?.includes(message.author.id);
    const isHardcodedAdmin = ADMIN_IDS.includes(message.author.id);

    if (!isBuyer && !isHardcodedAdmin) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('⛔ Permission refusée.')
      ]});
    }

    const user = message.mentions.users.first()
      || (args[0] ? await client.users.fetch(args[0]).catch(() => null) : null);

    if (!user) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription('❌ Mentionne un membre ou fournis son ID.\n**Usage:** `+revive @membre`')
    ]});

    let unblCount = 0, unbanCount = 0, failCount = 0;

    for (const [, guild] of client.guilds.cache) {
      const cfg = getGuildConfig(guild.id);

      // Retire de la blacklist
      if (cfg.blacklist?.includes(user.id)) {
        cfg.blacklist = cfg.blacklist.filter(id => id !== user.id);
        saveGuildConfig(guild.id, cfg);
        unblCount++;
      }

      // Unban
      const ban = await guild.bans.fetch(user.id).catch(() => null);
      if (ban) {
        await guild.bans.remove(user.id, `Revive par ${message.author.tag}`).then(() => unbanCount++).catch(() => failCount++);
      }
    }

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x57F287)
        .setTitle('✅ Revive effectué')
        .setDescription(`**${user.tag}** a été réhabilité sur tous les serveurs.`)
        .addFields(
          { name: '🚫 Unblacklist', value: `${unblCount} serveur(s)`, inline: true },
          { name: '🔨 Unban',       value: `${unbanCount} serveur(s)`, inline: true },
          { name: '❌ Échecs',      value: `${failCount}`, inline: true }
        )
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
