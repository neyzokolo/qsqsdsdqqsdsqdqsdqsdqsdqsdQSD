import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'roleclose',
  async execute(message, args) {
    // Vérifie si l'utilisateur est buyer, admin ou owner
    const isBuyer = global.buyers?.includes(message.author.id);
    const isAdmin = message.member.permissions.has(PermissionFlagsBits.Administrator);
    const isOwner = message.guild.ownerId === message.author.id;

    if (!isBuyer && !isAdmin && !isOwner) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission administrateur requise.')
      ]});
    }

    const role = message.mentions.roles.first();

    // Si aucun rôle mentionné, affiche la config actuelle
    if (!role) {
      const cfg = getGuildConfig(message.guild.id);
      const currentRoles = cfg.closeRoles || [];
      
      if (currentRoles.length === 0) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF9900)
            .setTitle('🔒 Configuration Role Close')
            .setDescription('Aucun rôle configuré pour fermer les salons.')
            .addFields(
              { name: '📝 Usage', value: '`+roleclose @role` - Ajoute un rôle\n`+roleclose remove @role` - Retire un rôle\n`+roleclose list` - Liste les rôles', inline: false }
            )
            .setFooter({ text: '© SupremeBots' })
            .setTimestamp()
        ]});
      }

      const roleList = currentRoles.map(roleId => {
        const r = message.guild.roles.cache.get(roleId);
        return r ? `<@&${roleId}>` : `~~${roleId}~~ (supprimé)`;
      }).join('\n');

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('🔒 Rôles autorisés à fermer les salons')
          .setDescription(roleList)
          .addFields(
            { name: '📝 Usage', value: '`+roleclose @role` - Ajoute un rôle\n`+roleclose remove @role` - Retire un rôle', inline: false }
          )
          .setFooter({ text: `${currentRoles.length} rôle(s) configuré(s)` })
          .setTimestamp()
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.closeRoles) cfg.closeRoles = [];

    // Commande remove
    if (args[0]?.toLowerCase() === 'remove') {
      if (!cfg.closeRoles.includes(role.id)) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF0000).setDescription(`❌ Le rôle ${role} n'est pas dans la liste.`)
        ]});
      }

      cfg.closeRoles = cfg.closeRoles.filter(id => id !== role.id);
      saveGuildConfig(message.guild.id, cfg);

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setDescription(`✅ Le rôle ${role} ne peut plus fermer les salons.`)
          .setFooter({ text: `${cfg.closeRoles.length} rôle(s) restant(s)` })
          .setTimestamp()
      ]});
    }

    // Ajoute le rôle
    if (cfg.closeRoles.includes(role.id)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF9900).setDescription(`⚠️ Le rôle ${role} est déjà dans la liste.`)
      ]});
    }

    cfg.closeRoles.push(role.id);
    saveGuildConfig(message.guild.id, cfg);

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setDescription(`✅ Le rôle ${role} peut maintenant fermer les salons avec \`+close\`.`)
        .setFooter({ text: `${cfg.closeRoles.length} rôle(s) configuré(s)` })
        .setTimestamp()
    ]});
  }
};
