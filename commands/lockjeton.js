import { EmbedBuilder, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'lockjeton',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Administrateur" requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.lockjeton) cfg.lockjeton = {
      enabled: false,
      allowedRoles: [],
      allowedUsers: [],
      lockedChannels: [],
      message: 'Ce salon est verrouillé par jeton.'
    };

    const sub = (args[0] || '').toLowerCase();

    if (!sub) {
      const lj = cfg.lockjeton;
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('🔒 Lockjeton')
          .addFields(
            { name: 'Statut',           value: lj.enabled ? '🟢 Activé' : '🔴 Désactivé', inline: true },
            { name: 'Salons verrouillés', value: lj.lockedChannels.length ? lj.lockedChannels.map(id => `<#${id}>`).join(', ') : 'Aucun', inline: false },
            { name: 'Rôles autorisés',  value: lj.allowedRoles.length ? lj.allowedRoles.map(id => `<@&${id}>`).join(', ') : 'Aucun', inline: false },
            { name: 'Users autorisés',  value: lj.allowedUsers.length ? lj.allowedUsers.map(id => `<@${id}>`).join(', ') : 'Aucun', inline: false },
            { name: 'Message',          value: `\`${lj.message}\``, inline: false }
          )
          .setDescription(
            '**Usage:**\n' +
            '`+lockjeton on/off` — activer/désactiver\n' +
            '`+lockjeton add #salon` — verrouiller un salon\n' +
            '`+lockjeton remove #salon` — déverrouiller un salon\n' +
            '`+lockjeton role add/remove @role` — gérer les rôles autorisés\n' +
            '`+lockjeton user add/remove @user` — gérer les users autorisés\n' +
            '`+lockjeton message <texte>` — changer le message de refus'
          )
          .setFooter({ text: '© SupremeBots' })
      ]});
    }

    if (sub === 'on') {
      cfg.lockjeton.enabled = true;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x57F287).setDescription('✅ Lockjeton **activé**.').setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()] });
    }

    if (sub === 'off') {
      cfg.lockjeton.enabled = false;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription('🔴 Lockjeton **désactivé**.').setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()] });
    }

    if (sub === 'add') {
      const ch = message.mentions.channels.first();
      if (!ch) return message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Mentionne un salon. Ex: `+lockjeton add #salon`')] });
      if (!cfg.lockjeton.lockedChannels.includes(ch.id)) cfg.lockjeton.lockedChannels.push(ch.id);
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x57F287).setDescription(`✅ ${ch} ajouté aux salons verrouillés.`).setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()] });
    }

    if (sub === 'remove') {
      const ch = message.mentions.channels.first();
      if (!ch) return message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Mentionne un salon.')] });
      cfg.lockjeton.lockedChannels = cfg.lockjeton.lockedChannels.filter(id => id !== ch.id);
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x57F287).setDescription(`✅ ${ch} retiré des salons verrouillés.`).setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()] });
    }

    if (sub === 'role') {
      const action = (args[1] || '').toLowerCase();
      const role = message.mentions.roles.first();
      if (!role || !['add', 'remove'].includes(action)) return message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+lockjeton role add/remove @role`')] });
      if (action === 'add') { if (!cfg.lockjeton.allowedRoles.includes(role.id)) cfg.lockjeton.allowedRoles.push(role.id); }
      else { cfg.lockjeton.allowedRoles = cfg.lockjeton.allowedRoles.filter(id => id !== role.id); }
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x57F287).setDescription(`✅ Rôle ${role} ${action === 'add' ? 'ajouté' : 'retiré'}.`).setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()] });
    }

    if (sub === 'user') {
      const action = (args[1] || '').toLowerCase();
      const user = message.mentions.users.first();
      if (!user || !['add', 'remove'].includes(action)) return message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+lockjeton user add/remove @user`')] });
      if (action === 'add') { if (!cfg.lockjeton.allowedUsers.includes(user.id)) cfg.lockjeton.allowedUsers.push(user.id); }
      else { cfg.lockjeton.allowedUsers = cfg.lockjeton.allowedUsers.filter(id => id !== user.id); }
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x57F287).setDescription(`✅ Utilisateur ${user} ${action === 'add' ? 'ajouté' : 'retiré'}.`).setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()] });
    }

    if (sub === 'message') {
      const msg = args.slice(1).join(' ');
      if (!msg) return message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Précise un message.')] });
      cfg.lockjeton.message = msg;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x57F287).setDescription(`✅ Message de refus défini sur : \`${msg}\``).setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()] });
    }

    return message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Sous-commande invalide. Utilise `+lockjeton` pour voir les options.')] });
  }
};
