import { EmbedBuilder } from 'discord.js';
import { getGuildConfig } from '../utils/store.js';

export default {
  name: 'invites',
  async execute(message, args, client) {
    const user = message.mentions.users.first()
      || (args[0] ? await client.users.fetch(args[0]).catch(() => null) : null)
      || message.author;

    const cfg = getGuildConfig(message.guild.id);

    // Invitations Discord réelles
    const guildInvites = await message.guild.invites.fetch().catch(() => null);
    const realInvites = guildInvites
      ? guildInvites.filter(inv => inv.inviter?.id === user.id).reduce((acc, inv) => acc + (inv.uses || 0), 0)
      : 0;

    // Bonus
    const bonus = cfg.inviteBonus?.[user.id] || 0;

    // Invitations trackées (depuis le tracker en mémoire)
    const tracked = global.inviteTracker?.[message.guild.id]?.[user.id] || { regular: 0, left: 0, fake: 0 };
    const regular = tracked.regular || realInvites;
    const left = tracked.left || 0;
    const fake = tracked.fake || 0;
    const total = regular + bonus - left - fake;

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle(`📨 Invitations de ${user.tag}`)
        .setThumbnail(user.displayAvatarURL())
        .setDescription(`**${user}** a **${total}** invitation(s) sur ce serveur.`)
        .addFields(
          { name: '✅ Régulières', value: `${regular}`, inline: true },
          { name: '🎁 Bonus',     value: `${bonus}`,   inline: true },
          { name: '📤 Partis',    value: `${left}`,    inline: true },
          { name: '🚫 Fausses',   value: `${fake}`,    inline: true },
          { name: '📊 Total',     value: `**${total}**`, inline: true }
        )
        .setFooter({ text: `Demandé par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
