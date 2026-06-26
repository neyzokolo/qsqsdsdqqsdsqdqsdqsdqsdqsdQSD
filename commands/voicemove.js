import { EmbedBuilder } from 'discord.js';

export default {
  name: 'voicemove',
  async execute(message, args) {
    const targetChannel = message.mentions.channels.last();
    const member = message.mentions.members.first();

    if (!targetChannel) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription('❌ Usage: `+voicemove @membre #channel` ou `+voicemove #channel_source #channel_dest`')
    ]});

    // +voicemove @membre #channel → déplace un membre spécifique
    if (member) {
      if (!member.voice.channel) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Ce membre n\'est pas dans un salon vocal.')
      ]});

      await member.voice.setChannel(targetChannel);

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setDescription(`✅ ${member} déplacé vers ${targetChannel}.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +voicemove #channel_source #channel_dest → déplace tout le monde
    const channels = message.mentions.channels;
    if (channels.size < 2) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription('❌ Mentionne 2 salons vocaux: `+voicemove #source #destination`')
    ]});

    const [sourceChannel, destChannel] = [...channels.values()];
    const members = sourceChannel.members;

    if (!members.size) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Aucun membre dans le salon source.')
    ]});

    for (const [, m] of members) {
      await m.voice.setChannel(destChannel).catch(() => {});
    }

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle('🔊 Membres déplacés')
        .addFields(
          { name: 'Source', value: `${sourceChannel}`, inline: true },
          { name: 'Destination', value: `${destChannel}`, inline: true },
          { name: 'Membres', value: `${members.size}`, inline: true }
        )
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};


