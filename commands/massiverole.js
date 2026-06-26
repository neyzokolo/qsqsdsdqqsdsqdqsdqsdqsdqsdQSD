import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';

export default {
  name: 'massiverole',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.ManageRoles)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Gérer les rôles" requise.')
      ]});
    }

    const role = message.mentions.roles.first() || message.guild.roles.cache.get(args[0]);
    if (!role) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription('❌ Mentionne un rôle ou donne son ID.\n**Usage:** `+massiverole @rôle` ou `+massrole @rôle`')
      ]});
    }

    const botMember = message.guild.members.me || await message.guild.members.fetchMe().catch(() => null);
    if (botMember && role.position >= botMember.roles.highest.position) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Ce rôle est supérieur ou égal au rôle du bot.')
      ]});
    }

    const members = await message.guild.members.fetch();
    const targets = members.filter(member => !member.user.bot && !member.roles.cache.has(role.id));

    if (!targets.size) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF9900).setDescription(`⚠️ Aucun membre humain n'a besoin de recevoir ${role}.`)
      ]});
    }

    const status = await message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setDescription(`⏳ Ajout de ${role} en cours pour **${targets.size}** membres...`)
    ]});

    let success = 0;
    let failed = 0;

    for (const [, member] of targets) {
      await member.roles.add(role).then(() => success++).catch(() => failed++);
    }

    return status.edit({ embeds: [
      new EmbedBuilder().setColor(0x57F287)
        .setTitle('✅ Massiverole terminé')
        .addFields(
          { name: '🎭 Rôle', value: `${role}`, inline: true },
          { name: '✅ Succès', value: `${success}`, inline: true },
          { name: '❌ Échecs', value: `${failed}`, inline: true }
        )
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
