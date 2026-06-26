import { PermissionFlagsBits, EmbedBuilder } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

function ensureSupportConfig(cfg) {
  if (!Array.isArray(cfg.supportRoles)) cfg.supportRoles = [];
  if (!cfg.supportConfig) {
    cfg.supportConfig = {
      keyword: '.gg/goldshop'
    };
  }
  if (typeof cfg.soutienNoLog !== 'boolean') {
    cfg.soutienNoLog = false;
  }
}

function buildEmbed(cfg) {
  const roles = cfg.supportRoles.length
    ? cfg.supportRoles.map(id => `<@&${id}>`).join(', ')
    : 'Aucun rôle configuré';

  return new EmbedBuilder()
    .setColor('#2b5cff')
    .setTitle('📦 • Soutien')
    .setDescription('Configuration du rôle automatique via le **statut personnalisé**.')
    .addFields(
      { name: 'Rôle(s)', value: roles, inline: false },
      { name: 'Texte détecté', value: `\`${cfg.supportConfig.keyword}\``, inline: false },
      { name: 'Logs ignorés', value: cfg.soutienNoLog ? 'Oui' : 'Non', inline: false },
      {
        name: 'Commandes',
        value: [
          '`+soutien`',
          '`+soutien config @rôle texte`',
          '`+soutien remove @rôle`',
          '`+soutien nolog on`',
          '`+soutien nolog off`'
        ].join('\n'),
        inline: false
      }
    )
    .setFooter({ text: 'SupremeBots' })
    .setTimestamp();
}

export default {
  name: 'soutien',
  async execute(message, args) {
    try {
      if (!message.guild) return;

      // Vérifie si l'utilisateur est buyer, admin ou owner
      const isBuyer = global.buyers?.includes(message.author.id);
      const isAdmin = message.member.permissions.has(PermissionFlagsBits.Administrator);
      const isOwner = message.guild.ownerId === message.author.id;

      if (!isBuyer && !isAdmin && !isOwner) {
        return message.channel.send({ content: '❌ Permission administrateur requise.' });
      }

      const cfg = getGuildConfig(message.guild.id);
      ensureSupportConfig(cfg);

      const sub = (args[0] || '').toLowerCase();

      if (sub === 'config') {
        const role = message.mentions.roles.first();
        if (!role) {
          return message.channel.send({
            content: '❌ Usage: `+soutien config @rôle texte`'
          });
        }

        const keyword = args.slice(2).join(' ').trim();
        if (!keyword) {
          return message.channel.send({
            content: '❌ Usage: `+soutien config @rôle texte`'
          });
        }

        cfg.supportRoles = [role.id];
        cfg.supportConfig.keyword = keyword.toLowerCase();
        saveGuildConfig(message.guild.id, cfg);

        const embed = new EmbedBuilder()
          .setColor('#2b5cff')
          .setTitle('✅ • Soutien configuré')
          .setDescription('Le système de soutien a été mis à jour.')
          .addFields(
            { name: 'Rôle', value: `${role}`, inline: false },
            { name: 'Texte à détecter', value: `\`${keyword}\``, inline: false },
            { name: 'Important', value: 'Le membre doit mettre ce texte dans son **statut personnalisé**, pas dans sa bio.', inline: false }
          )
          .setFooter({ text: 'SupremeBots' })
          .setTimestamp();

        return message.channel.send({ embeds: [embed] });
      }

      if (sub === 'remove') {
        const role = message.mentions.roles.first();
        if (!role) {
          return message.channel.send({
            content: '❌ Usage: `+soutien remove @rôle`'
          });
        }

        cfg.supportRoles = cfg.supportRoles.filter(id => id !== role.id);
        saveGuildConfig(message.guild.id, cfg);

        const embed = new EmbedBuilder()
          .setColor('#2b5cff')
          .setTitle('✅ • Rôle retiré')
          .setDescription(`${role} a été retiré du système de soutien.`)
          .setFooter({ text: 'SupremeBots' })
          .setTimestamp();

        return message.channel.send({ embeds: [embed] });
      }

      if (sub === 'nolog') {
        const value = (args[1] || '').toLowerCase();

        if (!['on', 'off'].includes(value)) {
          return message.channel.send({
            content: '❌ Usage: `+soutien nolog <on/off>`'
          });
        }

        cfg.soutienNoLog = value === 'on';
        saveGuildConfig(message.guild.id, cfg);

        const embed = new EmbedBuilder()
          .setColor('#2b5cff')
          .setTitle('✅ • Logs soutien')
          .setDescription(`Logs ignorés : **${cfg.soutienNoLog ? 'Oui' : 'Non'}**`)
          .setFooter({ text: 'SupremeBots' })
          .setTimestamp();

        return message.channel.send({ embeds: [embed] });
      }

      return message.channel.send({ embeds: [buildEmbed(cfg)] });
    } catch (err) {
      console.error('Erreur soutien:', err);
      return message.channel.send({ content: '❌ Erreur dans la commande soutien. Regarde la console.' });
    }
  }
};

