import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'givebonus',
  async execute(message, args, client) {
    if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Gérer le serveur" requise.')
      ]});
    }

    const amount = parseInt(args[0]);
    if (!amount || amount === 0) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Précise un nombre valide.\n**Usage:** `+givebonus <nombre> [@membre]`')
    ]});

    const user = message.mentions.users.first()
      || (args[1] ? await client.users.fetch(args[1]).catch(() => null) : null)
      || message.author;

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.inviteBonus) cfg.inviteBonus = {};
    if (!cfg.inviteBonus[user.id]) cfg.inviteBonus[user.id] = 0;

    cfg.inviteBonus[user.id] += amount;
    if (cfg.inviteBonus[user.id] < 0) cfg.inviteBonus[user.id] = 0;
    saveGuildConfig(message.guild.id, cfg);

    const action = amount > 0 ? 'ajouté' : 'retiré';
    const color = amount > 0 ? 0x57F287 : 0xFF0000;

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(color)
        .setTitle(`✅ Bonus d'invitations ${action}`)
        .addFields(
          { name: '👤 Membre', value: `${user.tag} (<@${user.id}>)`, inline: true },
          { name: `${amount > 0 ? '➕' : '➖'} Bonus ${action}`, value: `**${Math.abs(amount)}** invitation(s)`, inline: true },
          { name: '📊 Total bonus', value: `**${cfg.inviteBonus[user.id]}** invitation(s)`, inline: true }
        )
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
