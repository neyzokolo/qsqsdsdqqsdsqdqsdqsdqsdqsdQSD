import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'openmodmail',
  async execute(message, args, client) {
    if (!message.member.permissions.has(PermissionFlagsBits.ManageMessages)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Gérer les messages" requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);

    if (!cfg.modmail?.enabled || !cfg.modmail?.channelId) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Le modmail n\'est pas configuré. Utilise `+modmail` pour le configurer.')
      ]});
    }

    const target = message.mentions.members.first()
      || (args[0] ? await message.guild.members.fetch(args[0]).catch(() => null) : null);

    if (!target) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Mentionne un membre ou fournis son ID.\n**Usage:** `+openmodmail @membre`')
    ]});

    if (target.user.bot) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Tu ne peux pas ouvrir un modmail avec un bot.')
    ]});

    const modmailChannel = message.guild.channels.cache.get(cfg.modmail.channelId);
    if (!modmailChannel) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Salon modmail introuvable.')
    ]});

    if (!cfg.modmail.openThreads) cfg.modmail.openThreads = {};

    // Vérifie si un fil est déjà ouvert
    const existingThreadId = cfg.modmail.openThreads[target.id];
    if (existingThreadId) {
      const existingThread = modmailChannel.threads?.cache.get(existingThreadId);
      if (existingThread) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF9900)
            .setDescription(`⚠️ Un modmail est déjà ouvert avec ${target} : ${existingThread}`)
        ]});
      }
    }

    // Crée le fil
    const thread = await modmailChannel.threads.create({
      name: `📩 ${target.user.username} (${target.id})`,
      autoArchiveDuration: 1440,
      reason: `Modmail ouvert manuellement par ${message.author.tag}`
    }).catch(() => null);

    if (!thread) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Impossible de créer le fil modmail.')
    ]});

    cfg.modmail.openThreads[target.id] = thread.id;
    saveGuildConfig(message.guild.id, cfg);

    // Ajoute les permissions staff si configuré
    if (cfg.modmail.staffRoleId) {
      await thread.send({
        content: `<@&${cfg.modmail.staffRoleId}>`,
        embeds: [new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('📩 Modmail ouvert manuellement')
          .setDescription(`**Utilisateur :** ${target.user.tag} (<@${target.id}>)\n**ID :** \`${target.id}\`\n**Ouvert par :** ${message.author.tag}\n\n⚠️ Ce membre ne recevra pas de notification tant qu'aucun message ne lui sera envoyé via ce ticket.`)
          .setThumbnail(target.user.displayAvatarURL())
          .setTimestamp()]
      });
    } else {
      await thread.send({
        embeds: [new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('📩 Modmail ouvert manuellement')
          .setDescription(`**Utilisateur :** ${target.user.tag} (<@${target.id}>)\n**ID :** \`${target.id}\`\n**Ouvert par :** ${message.author.tag}\n\n⚠️ Ce membre ne recevra pas de notification tant qu'aucun message ne lui sera envoyé via ce ticket.`)
          .setThumbnail(target.user.displayAvatarURL())
          .setTimestamp()]
      });
    }

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x57F287)
        .setTitle('✅ Modmail ouvert')
        .setDescription(`Un modmail a été ouvert avec ${target} dans ${thread}.\n\n⚠️ ${target} ne recevra pas de notification tant qu'aucun message ne lui sera envoyé.`)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
