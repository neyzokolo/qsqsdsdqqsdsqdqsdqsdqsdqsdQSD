import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';
import { writeLeveling, readLeveling } from '../utils/leveling.js';

export default {
  name: 'levelconfig',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Administrateur" requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.leveling) cfg.leveling = { enabled: true, channelId: null, multiplier: 1, ignoredChannels: [], ignoredRoles: [] };

    const sub = (args[0] || '').toLowerCase();

    // +levelconfig reset → remet à 0 la config ET les données XP
    if (sub === 'reset') {
      cfg.leveling = { enabled: true, channelId: null, multiplier: 1, ignoredChannels: [], ignoredRoles: [] };
      saveGuildConfig(message.guild.id, cfg);

      const data = readLeveling();
      data[message.guild.id] = {};
      writeLeveling(data);

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setTitle('✅ Leveling réinitialisé')
          .setDescription('La configuration et toutes les données XP du serveur ont été remises à zéro.')
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +levelconfig (sans args) → affiche la config
    if (!sub) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('⚙️ Levelconfig')
          .addFields(
            { name: 'Statut',          value: cfg.leveling.enabled ? '🟢 Activé' : '🔴 Désactivé', inline: true },
            { name: 'Salon level up',  value: cfg.leveling.channelId ? `<#${cfg.leveling.channelId}>` : 'Salon actuel', inline: true },
            { name: 'Multiplicateur', value: `x${cfg.leveling.multiplier || 1}`, inline: true },
            { name: 'Salons ignorés', value: cfg.leveling.ignoredChannels?.length ? cfg.leveling.ignoredChannels.map(id => `<#${id}>`).join(', ') : 'Aucun', inline: false },
            { name: 'Rôles ignorés',  value: cfg.leveling.ignoredRoles?.length ? cfg.leveling.ignoredRoles.map(id => `<@&${id}>`).join(', ') : 'Aucun', inline: false },
          )
          .setDescription(
            '**Usage:**\n' +
            '`+levelconfig on/off` — activer/désactiver\n' +
            '`+levelconfig channel #salon` — salon de level up\n' +
            '`+levelconfig multiplier <x>` — multiplicateur d\'XP\n' +
            '`+levelconfig ignore channel #salon` — ignorer un salon\n' +
            '`+levelconfig ignore role @role` — ignorer un rôle\n' +
            '`+levelconfig reset` — tout réinitialiser'
          )
          .setFooter({ text: '© SupremeBots' })
      ]});
    }

    if (sub === 'on') {
      cfg.leveling.enabled = true;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x57F287).setDescription('✅ Leveling **activé**.').setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()] });
    }

    if (sub === 'off') {
      cfg.leveling.enabled = false;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription('🔴 Leveling **désactivé**.').setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()] });
    }

    if (sub === 'channel') {
      const ch = message.mentions.channels.first();
      if (!ch) return message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Mentionne un salon.')] });
      cfg.leveling.channelId = ch.id;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x57F287).setDescription(`✅ Salon de level up défini sur ${ch}.`).setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()] });
    }

    if (sub === 'multiplier') {
      const val = parseFloat(args[1]);
      if (!val || val < 0.1) return message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Multiplicateur invalide (min: 0.1).')] });
      cfg.leveling.multiplier = val;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x57F287).setDescription(`✅ Multiplicateur d'XP défini sur **x${val}**.`).setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()] });
    }

    if (sub === 'ignore') {
      const type = (args[1] || '').toLowerCase();
      if (type === 'channel') {
        const ch = message.mentions.channels.first();
        if (!ch) return message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Mentionne un salon.')] });
        if (!cfg.leveling.ignoredChannels) cfg.leveling.ignoredChannels = [];
        if (!cfg.leveling.ignoredChannels.includes(ch.id)) cfg.leveling.ignoredChannels.push(ch.id);
        else cfg.leveling.ignoredChannels = cfg.leveling.ignoredChannels.filter(id => id !== ch.id);
        saveGuildConfig(message.guild.id, cfg);
        return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x57F287).setDescription(`✅ ${ch} ${cfg.leveling.ignoredChannels.includes(ch.id) ? 'ignoré' : 'retiré des ignorés'}.`).setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()] });
      }
      if (type === 'role') {
        const role = message.mentions.roles.first();
        if (!role) return message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Mentionne un rôle.')] });
        if (!cfg.leveling.ignoredRoles) cfg.leveling.ignoredRoles = [];
        if (!cfg.leveling.ignoredRoles.includes(role.id)) cfg.leveling.ignoredRoles.push(role.id);
        else cfg.leveling.ignoredRoles = cfg.leveling.ignoredRoles.filter(id => id !== role.id);
        saveGuildConfig(message.guild.id, cfg);
        return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x57F287).setDescription(`✅ ${role} ${cfg.leveling.ignoredRoles.includes(role.id) ? 'ignoré' : 'retiré des ignorés'}.`).setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()] });
      }
    }

    return message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Sous-commande invalide. Utilise `+levelconfig` pour voir les options.')] });
  }
};
