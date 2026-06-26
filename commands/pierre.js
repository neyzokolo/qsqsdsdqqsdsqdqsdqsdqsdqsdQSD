import { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';

if (!global.pierreSessions) global.pierreSessions = {};

const CHOICES = { pierre: '🪨', papier: '📄', ciseau: '✂️' };
const WINS = { pierre: 'ciseau', papier: 'pierre', ciseau: 'papier' };

function getResult(c1, c2) {
  if (c1 === c2) return 'draw';
  return WINS[c1] === c2 ? 'win' : 'lose';
}

function buildRow(sessionId, disabled = false) {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(`ppc_${sessionId}_pierre`).setLabel('🪨 Pierre').setStyle(ButtonStyle.Secondary).setDisabled(disabled),
    new ButtonBuilder().setCustomId(`ppc_${sessionId}_papier`).setLabel('📄 Papier').setStyle(ButtonStyle.Primary).setDisabled(disabled),
    new ButtonBuilder().setCustomId(`ppc_${sessionId}_ciseau`).setLabel('✂️ Ciseau').setStyle(ButtonStyle.Danger).setDisabled(disabled),
  );
}

export default {
  name: 'pierre',
  async execute(message, args) {
    const opponent = message.mentions.members.first();
    const vsBot = !opponent;

    const id = `${message.author.id}_${Date.now()}`;
    global.pierreSessions[id] = {
      id,
      p1: message.author.id, p1Tag: message.author.tag, p1Choice: null,
      p2: opponent?.id || 'bot', p2Tag: opponent?.user.tag || 'SupremeBot', p2Choice: null,
      vsBot
    };

    const embed = new EmbedBuilder().setColor(0x2B5CFF)
      .setTitle('🪨📄✂️ Pierre / Papier / Ciseau')
      .setDescription(vsBot
        ? `**${message.author.tag}** vs **SupremeBot**\n\nFais ton choix !`
        : `**${message.author.tag}** vs **${opponent.user.tag}**\n\n<@${message.author.id}>, fais ton choix !`)
      .setFooter({ text: 'Clique sur ton choix !' });

    await message.channel.send({ embeds: [embed], components: [buildRow(id)] });
    setTimeout(() => { delete global.pierreSessions[id]; }, 60000);
  }
};
