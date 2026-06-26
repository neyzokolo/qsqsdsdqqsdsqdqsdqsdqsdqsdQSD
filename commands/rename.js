import { PermissionFlagsBits, EmbedBuilder } from 'discord.js';
import { getGuildConfig, getTicket } from '../utils/store.js';

export default {
  name: 'rename',
  async execute(message, args) {
    const name = args.join('-').toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 100);
    if (!name) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription('❌ Usage : `+rename <nom>`')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    const ticket = getTicket(message.guild.id, message.channel.id);

    // Vérifie si c'est un ticket
    const isTicket = !!ticket;

    // Vérifie si c'est un fil modmail
    const isModmail = message.channel.isThread?.() &&
      Object.values(cfg.modmail?.openThreads || {}).includes(message.channel.id);

    if (!isTicket && !isModmail) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription('❌ Cette commande ne peut être utilisée que dans un ticket ou un modmail.')
      ]});
    }

    // Vérif permissions : staff ticket ou admin
    const isAdmin = message.member.permissions.has(PermissionFlagsBits.Administrator);
    const isStaff = cfg.ticket?.staffRoleId && message.member.roles.cache.has(cfg.ticket.staffRoleId);

    if (!isAdmin && !isStaff) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription('❌ Seul le staff ou un administrateur peut renommer.')
      ]});
    }

    const oldName = message.channel.name;
    await message.channel.setName(name).catch(() => {});

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle('✏️ Renommé')
        .setDescription(`\`${oldName}\` → \`${name}\``)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
