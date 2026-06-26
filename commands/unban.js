import { EmbedBuilder } from 'discord.js';

export default {
  name: 'unban',
  async execute(message, args) {
    // +unban all
    if ((args[0] || '').toLowerCase() === 'all') {
      const bans = await message.guild.bans.fetch();

      if (!bans.size) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF).setDescription('✅ Aucun membre banni.')
      ]});

      for (const [id] of bans) {
        await message.guild.members.unban(id).catch(() => {});
      }

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('✅ Tous les membres débannnis')
          .setDescription(`${bans.size} membre(s) ont été débannnis.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +unban <ID>
    const id = args[0]?.replace(/[<@>]/g, '');
    if (!id) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+unban <ID>` ou `+unban all`')
    ]});

    try {
      await message.guild.members.unban(id);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setDescription(`✅ Membre \`${id}\` débanni.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    } catch {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Membre introuvable ou pas banni.')
      ]});
    }
  }
};


