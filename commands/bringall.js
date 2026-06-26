import { ChannelType, PermissionFlagsBits, EmbedBuilder } from 'discord.js';

// +bringall <#salon_vocal>  → déplace tous les membres vocaux vers ce salon
export default {
  name: 'bringall',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.MoveMembers)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Déplacer des membres" requise.')
      ]});
    }

    const target = message.mentions.channels.first() || message.guild.channels.cache.get(args[0]);

    if (!target || target.type !== ChannelType.GuildVoice) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription('❌ Mentionne un salon vocal valide.\nUsage : `+bringall #salon-vocal`')
      ]});
    }

    // Récupère tous les membres dans des salons vocaux (sauf le salon cible)
    await message.guild.members.fetch();
    const membersToMove = message.guild.members.cache.filter(
      m => m.voice.channelId && m.voice.channelId !== target.id
    );

    if (!membersToMove.size) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF9900)
          .setDescription('⚠️ Aucun membre à déplacer (tous sont déjà dans ce salon ou aucun n\'est en vocal).')
      ]});
    }

    let moved = 0;
    for (const [, member] of membersToMove) {
      await member.voice.setChannel(target).catch(() => {});
      moved++;
    }

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle('🔊 Membres déplacés')
        .setDescription(`**${moved}** membre(s) ont été déplacés vers <#${target.id}>.`)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
