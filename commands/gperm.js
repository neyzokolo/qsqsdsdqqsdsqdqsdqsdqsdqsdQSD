import { EmbedBuilder, PermissionFlagsBits, PermissionsBitField } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

const AVAILABLE_PERMS = [
  { key: 'Administrator',          label: 'Administrateur',              flag: PermissionFlagsBits.Administrator },
  { key: 'ManageGuild',            label: 'Gérer le serveur',            flag: PermissionFlagsBits.ManageGuild },
  { key: 'ManageRoles',            label: 'Gérer les rôles',             flag: PermissionFlagsBits.ManageRoles },
  { key: 'ManageChannels',         label: 'Gérer les salons',            flag: PermissionFlagsBits.ManageChannels },
  { key: 'ManageMessages',         label: 'Gérer les messages',          flag: PermissionFlagsBits.ManageMessages },
  { key: 'ManageNicknames',        label: 'Gérer les pseudos',           flag: PermissionFlagsBits.ManageNicknames },
  { key: 'ManageWebhooks',         label: 'Gérer les webhooks',          flag: PermissionFlagsBits.ManageWebhooks },
  { key: 'BanMembers',             label: 'Bannir des membres',          flag: PermissionFlagsBits.BanMembers },
  { key: 'KickMembers',            label: 'Expulser des membres',        flag: PermissionFlagsBits.KickMembers },
  { key: 'MuteMembers',            label: 'Rendre muet (vocal)',         flag: PermissionFlagsBits.MuteMembers },
  { key: 'DeafenMembers',          label: 'Mettre en sourdine (vocal)',  flag: PermissionFlagsBits.DeafenMembers },
  { key: 'MoveMembers',            label: 'Déplacer des membres',        flag: PermissionFlagsBits.MoveMembers },
  { key: 'MentionEveryone',        label: 'Mentionner @everyone',        flag: PermissionFlagsBits.MentionEveryone },
  { key: 'CreateInstantInvite',    label: 'Créer des invitations',       flag: PermissionFlagsBits.CreateInstantInvite },
  { key: 'SendMessages',           label: 'Envoyer des messages',        flag: PermissionFlagsBits.SendMessages },
  { key: 'AttachFiles',            label: 'Joindre des fichiers',        flag: PermissionFlagsBits.AttachFiles },
  { key: 'EmbedLinks',             label: 'Intégrer des liens',          flag: PermissionFlagsBits.EmbedLinks },
  { key: 'AddReactions',           label: 'Ajouter des réactions',       flag: PermissionFlagsBits.AddReactions },
  { key: 'UseExternalEmojis',      label: 'Emojis externes',             flag: PermissionFlagsBits.UseExternalEmojis },
  { key: 'ChangeNickname',         label: 'Changer son pseudo',          flag: PermissionFlagsBits.ChangeNickname },
];

export default {
  name: 'gperm',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Administrateur" requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.disabledPerms) cfg.disabledPerms = [];

    // +gperm list
    if (!args[0] || args[0].toLowerCase() === 'list') {
      const disabled = cfg.disabledPerms;
      const lines = AVAILABLE_PERMS.map((p, i) =>
        `\`${String(i + 1).padStart(2, '0')}\` ${disabled.includes(p.key) ? '🔴' : '🟢'} ${p.label}`
      ).join('\n');

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('⚙️ Permissions du serveur')
          .setDescription(lines + '\n\n**Usage:** `+gperm disable <numéro>` / `+gperm enable <numéro>`')
          .setFooter({ text: '🟢 Activée • 🔴 Désactivée' })
      ]});
    }

    const action = args[0].toLowerCase();
    const num = parseInt(args[1]);

    if (!['disable', 'enable'].includes(action)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription('❌ Usage:\n`+gperm list` — voir les permissions\n`+gperm disable <numéro>` — désactiver\n`+gperm enable <numéro>` — réactiver')
      ]});
    }

    if (!num || num < 1 || num > AVAILABLE_PERMS.length) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription(`❌ Numéro invalide. Utilise \`+gperm list\` pour voir la liste (1-${AVAILABLE_PERMS.length}).`)
      ]});
    }

    const perm = AVAILABLE_PERMS[num - 1];

    if (action === 'disable') {
      if (cfg.disabledPerms.includes(perm.key)) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF9900).setDescription(`⚠️ La permission **${perm.label}** est déjà désactivée.`)
        ]});
      }

      // Applique le deny sur @everyone pour tous les salons
      const everyone = message.guild.roles.everyone;
      let success = 0, failed = 0;
      for (const [, ch] of message.guild.channels.cache) {
        await ch.permissionOverwrites.edit(everyone, { [perm.key]: false })
          .then(() => success++).catch(() => failed++);
      }

      cfg.disabledPerms.push(perm.key);
      saveGuildConfig(message.guild.id, cfg);

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setTitle('🔴 Permission désactivée')
          .setDescription(`**${perm.label}** a été désactivée pour @everyone sur tous les salons.`)
          .addFields(
            { name: '✅ Salons modifiés', value: `${success}`, inline: true },
            { name: '❌ Échecs', value: `${failed}`, inline: true }
          )
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (action === 'enable') {
      if (!cfg.disabledPerms.includes(perm.key)) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF9900).setDescription(`⚠️ La permission **${perm.label}** n'est pas désactivée.`)
        ]});
      }

      // Retire le deny sur @everyone pour tous les salons
      const everyone = message.guild.roles.everyone;
      let success = 0, failed = 0;
      for (const [, ch] of message.guild.channels.cache) {
        await ch.permissionOverwrites.edit(everyone, { [perm.key]: null })
          .then(() => success++).catch(() => failed++);
      }

      cfg.disabledPerms = cfg.disabledPerms.filter(k => k !== perm.key);
      saveGuildConfig(message.guild.id, cfg);

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setTitle('🟢 Permission réactivée')
          .setDescription(`**${perm.label}** a été réactivée pour @everyone sur tous les salons.`)
          .addFields(
            { name: '✅ Salons modifiés', value: `${success}`, inline: true },
            { name: '❌ Échecs', value: `${failed}`, inline: true }
          )
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }
  }
};
