import { EmbedBuilder } from 'discord.js';

export default {
  name: 'delrole',
  async execute(message) {
    const member = message.mentions.members.first();
    const role = message.mentions.roles.first();

    if (!member || !role) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+delrole @user @role`')
    ]});

    await member.roles.remove(role);
    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF).setDescription('✅ Rôle retiré.')
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};


