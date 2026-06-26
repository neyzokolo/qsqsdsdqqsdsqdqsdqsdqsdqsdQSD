import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder
} from 'discord.js';

const ADMIN_IDS = ['1400111418358894646', '1493687984862789642', '1332072417878737062'];

export default {
  name: 'createlicense',

  async execute(message) {
    if (!ADMIN_IDS.includes(message.author.id)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('⛔ Permission refusée.')
      ]});
    }

    const embed = new EmbedBuilder()
      .setColor(0x2B5CFF)
      .setTitle('🔑 Création de licence')
      .setDescription('Clique sur le bouton ci-dessous pour créer une nouvelle licence.')
      .addFields(
        { name: '⏱️ Durées disponibles', value: '`1m` — 1 mois\n`2m` — 2 mois\n`6m` — 6 mois\n`lifetime` — À vie', inline: false }
      )
      .setFooter({ text: "License System" })
      .setTimestamp();

    await message.channel.send({
      embeds: [embed],
      components: [
        new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId('open_license_modal')
            .setLabel('Créer une licence')
            .setStyle(ButtonStyle.Primary)
            .setEmoji('🔑')
        )
      ]
    });
  }
};


