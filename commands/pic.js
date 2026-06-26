import { EmbedBuilder } from 'discord.js';

export default {
  name: 'pic',
  async execute(message, args, client) {
    const user = message.mentions.users.first()
      || (args[0] ? await client.users.fetch(args[0]).catch(() => null) : null)
      || message.author;

    const member = message.guild.members.cache.get(user.id);
    const serverAvatar = member?.displayAvatarURL({ size: 4096, extension: 'png' });
    const globalAvatar = user.displayAvatarURL({ size: 4096, extension: 'png' });

    const embed = new EmbedBuilder()
      .setColor(0x2B5CFF)
      .setTitle(`🖼️ Avatar de ${user.tag}`)
      .setImage(serverAvatar || globalAvatar)
      .setFooter({ text: `ID: ${user.id}` });

    // Si avatar serveur différent de l'avatar global
    if (serverAvatar && serverAvatar !== globalAvatar) {
      embed.setDescription(`[Avatar global](${globalAvatar}) • [Avatar serveur](${serverAvatar})`);
    } else {
      embed.setDescription(`[Lien direct](${globalAvatar})`);
    }

    return message.channel.send({ embeds: [embed] });
  }
};
