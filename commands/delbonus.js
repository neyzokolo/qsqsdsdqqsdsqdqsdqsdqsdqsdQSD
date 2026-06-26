import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'delbonus',
  async execute(message, args, client) {
    if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Gérer le serveur" requise.')
      ]});
    }

    const amount = parseInt(args[0]);
    if (!amount || amount < 1) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Précise un nombre valide.\n**Usage:** `+delbonus <nombre> @membre`')
    ]});

    const user = message.mentions.users.first()
      || (args[1] ? await client.users.fetch(args[1]).catch(() => null) : null);

    if (!user) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Mentionne un membre ou fournis son ID.\n**Usage:** `+delbonus <nombre> @membre`')
    ]});

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.inviteBonus) cfg.inviteBonus = {};
    if (!cfg.inviteBonus[user.id]) cfg.inviteBonus[user.id] = 0;

    cfg.inviteBonus[user.id] = Math.max(0, cfg.inviteBonus[user.id] - amount);
    saveGuildConfig(message.guild.id, cfg);

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF4444)
        .setTitle('✅ Bonus retiré')
        .addFields(
          { name: '👤 Membre',       value: `${user.tag} (<@${user.id}>)`, inline: true },
          { name: '➖ Bonus retiré', value: `**${amount}** invitation(s)`,  inline: true },
          { name: '📊 Total bonus',  value: `**${cfg.inviteBonus[user.id]}** invitation(s)`, inline: true }
        )
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
