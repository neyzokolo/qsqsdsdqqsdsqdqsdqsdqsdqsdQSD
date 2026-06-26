import { PermissionFlagsBits, EmbedBuilder } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

const LEVELS = {
  '1': 'Owner seulement',
  '2': 'Owner + Managers',
  '3': 'Owner + Managers + WL',
  '4': 'Admins Discord',
  '5': 'Manage Messages',
  'public': 'Tout le monde',
};

export default {
  name: 'change',
  async execute(message, args, client) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission administrateur requise.')
      ]});
    }

    const [cmdName, level] = args;

    // +change <commande> on/off → activer/désactiver
    if (level?.toLowerCase() === 'on' || level?.toLowerCase() === 'off') {
      if (!client.commands.has(cmdName.toLowerCase())) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF0000).setDescription(`❌ La commande \`${cmdName}\` n'existe pas.`)
        ]});
      }
      const cfg = getGuildConfig(message.guild.id);
      if (!cfg.disabledCmds) cfg.disabledCmds = [];

      if (level.toLowerCase() === 'off') {
        if (!cfg.disabledCmds.includes(cmdName.toLowerCase())) cfg.disabledCmds.push(cmdName.toLowerCase());
        saveGuildConfig(message.guild.id, cfg);
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF0000)
            .setDescription(`🔴 La commande \`+${cmdName.toLowerCase()}\` a été **désactivée**.`)
            .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
        ]});
      } else {
        cfg.disabledCmds = cfg.disabledCmds.filter(c => c !== cmdName.toLowerCase());
        saveGuildConfig(message.guild.id, cfg);
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0x57F287)
            .setDescription(`🟢 La commande \`+${cmdName.toLowerCase()}\` a été **réactivée**.`)
            .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
        ]});
      }
    }

    // +change remove <commande>
    if (cmdName?.toLowerCase() === 'remove') {
      const target = level?.toLowerCase();
      if (!target) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF0000)
            .setDescription('❌ Usage : `+change remove <commande>`')
        ]});
      }
      const cfg = getGuildConfig(message.guild.id);
      if (!cfg.cmdPerms?.[target]) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF9900)
            .setDescription(`⚠️ Aucun override trouvé pour la commande \`${target}\`.`)
        ]});
      }
      delete cfg.cmdPerms[target];
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('⚙️ Override supprimé')
          .setDescription(`La commande \`+${target}\` revient à ses permissions par défaut.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (!cmdName || !level) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setTitle('⚙️ Change')
          .setDescription(
            '**Usage :** `+change <commande> <niveau>`\n\n' +
            '**Niveaux disponibles :**\n' +
            '`1` — Owner seulement\n' +
            '`2` — Owner + Managers\n' +
            '`3` — Owner + Managers + WL\n' +
            '`4` — Admins Discord\n' +
            '`5` — Manage Messages\n' +
            '`public` — Tout le monde\n\n' +
            '**Exemple :** `+change ban 4`'
          )
      ]});
    }

    if (!LEVELS[level.toLowerCase()]) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription(`❌ Niveau invalide. Utilise : \`1\`, \`2\`, \`3\`, \`4\`, \`5\` ou \`public\`.`)
      ]});
    }

    if (!client.commands.has(cmdName.toLowerCase())) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription(`❌ La commande \`${cmdName}\` n'existe pas.`)
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.cmdPerms) cfg.cmdPerms = {};
    cfg.cmdPerms[cmdName.toLowerCase()] = level.toLowerCase();
    saveGuildConfig(message.guild.id, cfg);

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle('⚙️ Permission modifiée')
        .setDescription(`La commande \`+${cmdName.toLowerCase()}\` est maintenant accessible par : **${LEVELS[level.toLowerCase()]}**`)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
