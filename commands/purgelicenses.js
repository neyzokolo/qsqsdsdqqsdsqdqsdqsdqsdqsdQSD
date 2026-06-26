import { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { readLicenses, writeLicensesData, addLog } from '../managelicense/database.js';
import { deleteBot } from '../managelicense/deploy.js';

const ADMIN_IDS = ['1400111418358894646', '1493687984862789642', '1332072417878737062'];

export default {
  name: 'purgelicenses',
  async execute(message, args, client) {
    if (!ADMIN_IDS.includes(message.author.id)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('⛔ Permission refusée.')
      ]});
    }

    const licenses = readLicenses();
    const buyers = global.buyers || [];
    const deployedCount = licenses.filter(l => l.deployed).length;

    // Demande de confirmation
    const confirmEmbed = new EmbedBuilder()
      .setColor(0xFF0000)
      .setTitle('⚠️ Confirmation requise')
      .setDescription(
        `Tu es sur le point de **tout supprimer** :\n\n` +
        `🔑 **${licenses.length}** licence(s) au total\n` +
        `🤖 **${deployedCount}** bot(s) déployé(s) (arrêtés + dossiers supprimés)\n` +
        `💰 **${buyers.length}** buyer(s)\n\n` +
        `**Cette action est irréversible.** Confirme en cliquant sur le bouton.`
      )
      .setFooter({ text: `Demandé par ${message.author.tag}` })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('purge_confirm')
        .setLabel('✅ Confirmer la suppression')
        .setStyle(ButtonStyle.Danger),
      new ButtonBuilder()
        .setCustomId('purge_cancel')
        .setLabel('❌ Annuler')
        .setStyle(ButtonStyle.Secondary)
    );

    const confirmMsg = await message.channel.send({ embeds: [confirmEmbed], components: [row] });

    const collector = confirmMsg.createMessageComponentCollector({
      filter: i => i.user.id === message.author.id,
      time: 30000,
      max: 1
    });

    collector.on('collect', async interaction => {
      await interaction.deferUpdate();

      if (interaction.customId === 'purge_cancel') {
        return confirmMsg.edit({
          embeds: [new EmbedBuilder().setColor(0x808080).setDescription('❌ Suppression annulée.')],
          components: []
        });
      }

      // Suppression en cours
      const progressEmbed = new EmbedBuilder()
        .setColor(0xFF9900)
        .setTitle('⏳ Suppression en cours...')
        .setDescription('Arrêt et suppression des bots déployés...');

      await confirmMsg.edit({ embeds: [progressEmbed], components: [] });

      const errors = [];
      let deletedBots = 0;

      // 1. Supprime tous les bots déployés
      const deployed = licenses.filter(l => l.deployed);
      for (const license of deployed) {
        const result = await deleteBot(license.licenseKey);
        if (result.status === 'success') {
          deletedBots++;
        } else {
          errors.push(`❌ Erreur suppression bot \`${license.licenseKey}\`: ${result.message}`);
        }
      }

      // 2. Vide toutes les licences
      writeLicensesData([]);
      await addLog('PURGE_ALL_LICENSES', message.author.id, {
        totalLicenses: licenses.length,
        deployedBots: deployedCount,
        totalBuyers: buyers.length
      });

      // 3. Vide les buyers
      global.buyers = [];

      // Résultat final
      const resultEmbed = new EmbedBuilder()
        .setColor(errors.length ? 0xFF9900 : 0x57F287)
        .setTitle('🗑️ Purge terminée')
        .addFields(
          { name: '🔑 Licences supprimées', value: `${licenses.length}`, inline: true },
          { name: '🤖 Bots supprimés', value: `${deletedBots}/${deployedCount}`, inline: true },
          { name: '💰 Buyers supprimés', value: `${buyers.length}`, inline: true }
        )
        .setFooter({ text: `Par ${message.author.tag}` })
        .setTimestamp();

      if (errors.length) {
        resultEmbed.addFields({ name: '⚠️ Erreurs', value: errors.join('\n').slice(0, 1024) });
      }

      await confirmMsg.edit({ embeds: [resultEmbed], components: [] });
    });

    collector.on('end', (collected) => {
      if (collected.size === 0) {
        confirmMsg.edit({
          embeds: [new EmbedBuilder().setColor(0x808080).setDescription('⏱️ Délai expiré. Suppression annulée.')],
          components: []
        }).catch(() => {});
      }
    });
  }
};
