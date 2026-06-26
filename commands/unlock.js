import { EmbedBuilder, PermissionsBitField } from 'discord.js';

export default {
  name: 'unlock',
  async execute(message) {
    await message.channel.permissionOverwrites.edit(message.guild.roles.everyone, {
      SendMessages: true
    });

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setDescription('🔓 Salon déverrouillé.')
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};


