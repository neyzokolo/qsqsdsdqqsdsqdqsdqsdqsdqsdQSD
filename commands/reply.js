import { EmbedBuilder } from 'discord.js';
export default {
  name: 'reply',
  async execute(message, args, client) {
    if (!message.guild) return;
    if (!message.member.permissions.has('ManageMessages')) {
      return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('❌ Permission insuffisante.')] });
    }

    const userId = args[0];
    const content = args.slice(1).join(' ');

    if (!userId || !content) {
      return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('❌ Usage: `+reply <userId> <message>`')] });
    }

    try {
      const user = await client.users.fetch(userId);
      await user.send(`📩 **Réponse du staff ${message.guild.name}**\n\n${content}`);
      await message.channel.send(`✅ Réponse envoyée à **${user.tag}**.`);
    } catch (err) {
      console.error(err);
      await message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('❌ Impossible d’envoyer le message privé.')] });
    }
  }
};


