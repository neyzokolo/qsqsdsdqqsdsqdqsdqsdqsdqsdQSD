import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder
} from 'discord.js';

const ADMIN_IDS = ['1400111418358894646', '1493687984862789642', '1332072417878737062'];

export default {
  name: 'deletebot',

  async execute(message) {
    if (!ADMIN_IDS.includes(message.author.id)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('⛔ Permission refusée.')
      ]});
    }

    const embed = new EmbedBuilder()
      .setColor(0xFF4444)
      .setTitle('🗑️ Suppression de bot')
      .setDescription('Clique sur le bouton ci-dessous pour supprimer un bot déployé.')
      .addFields(
        { name: '⚠️ Attention', value: 'Cette action est **irréversible**. Le bot sera arrêté et tous ses fichiers supprimés.', inline: false }
      )
      .setFooter({ text: " Deploy System" })
      .setTimestamp();

    await message.channel.send({
      embeds: [embed],
      components: [
        new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId('open_deletebot_modal')
            .setLabel('Supprimer un bot')
            .setStyle(ButtonStyle.Danger)
            .setEmoji('🗑️')
        )
      ]
    });
  }
};


