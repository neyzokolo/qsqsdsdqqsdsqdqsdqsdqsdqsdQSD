import { EmbedBuilder, PermissionsBitField } from 'discord.js';

export default {
  name: 'lock',
  async execute(message) {
    await message.channel.permissionOverwrites.edit(message.guild.roles.everyone, {
      SendMessages: false
    });

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setDescription('🔒 Salon verrouillé.')
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};


