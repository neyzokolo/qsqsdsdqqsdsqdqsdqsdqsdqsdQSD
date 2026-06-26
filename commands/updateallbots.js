import { EmbedBuilder } from 'discord.js';
import { readLicenses } from '../managelicense/database.js';
import { updateBot } from '../managelicense/deploy.js';

const ADMIN_IDS = ['1400111418358894646', '1493687984862789642', '1332072417878737062'];

export default {
  name: 'updateallbots',
  async execute(message, args, client) {
    if (!ADMIN_IDS.includes(message.author.id)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('⛔ Permission refusée.')
      ]});
    }

    const licenses = readLicenses();
    const deployed = licenses.filter(l => l.deployed && l.botFolder);

    if (!deployed.length) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF9900).setDescription('⚠️ Aucun bot déployé à mettre à jour.')
      ]});
    }

    const progressMsg = await message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF9900)
        .setTitle('⏳ Mise à jour en cours...')
        .setDescription(`Mise à jour de **${deployed.length}** bot(s) déployé(s)...`)
    ]});

    const results = [];
    let success = 0;
    let failed = 0;

    for (const license of deployed) {
      const result = await updateBot(license.licenseKey, { token: null });
      if (result.status === 'success') {
        success++;
        results.push(`✅ \`${license.licenseKey}\` — Bot ID: \`${license.botId || 'N/A'}\``);
      } else {
        failed++;
        results.push(`❌ \`${license.licenseKey}\` — Erreur: ${result.message}`);
      }
    }

    const resultEmbed = new EmbedBuilder()
      .setColor(failed > 0 ? 0xFF9900 : 0x57F287)
      .setTitle('🔄 Mise à jour terminée')
      .setDescription(results.join('\n').slice(0, 4000))
      .addFields(
        { name: '✅ Réussis', value: `${success}`, inline: true },
        { name: '❌ Échoués', value: `${failed}`, inline: true },
        { name: '📊 Total', value: `${deployed.length}`, inline: true }
      )
      .setFooter({ text: `Par ${message.author.tag}` })
      .setTimestamp();

    await progressMsg.edit({ embeds: [resultEmbed] });
  }
};
