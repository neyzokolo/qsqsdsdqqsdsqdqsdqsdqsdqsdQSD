import { PermissionFlagsBits, EmbedBuilder } from 'discord.js';

export default {
  name: 'clearwb',
  async execute(message) {
    if (!message.member.permissions.has(PermissionFlagsBits.ManageWebhooks)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Gérer les webhooks" requise.')
      ]});
    }

    const webhooks = await message.guild.fetchWebhooks().catch(() => null);
    if (!webhooks?.size) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF9900).setDescription('⚠️ Aucun webhook trouvé sur ce serveur.')
      ]});
    }

    let deleted = 0;
    for (const [, wh] of webhooks) {
      await wh.delete('clearwb').catch(() => {});
      deleted++;
    }

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle('🗑️ Webhooks supprimés')
        .setDescription(`**${deleted}** webhook(s) ont été supprimés du serveur.`)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
