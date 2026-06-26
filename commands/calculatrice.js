import { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';

if (!global.calcSessions) global.calcSessions = {};

function buildCalcEmbed(display) {
  return new EmbedBuilder()
    .setColor(0x2B5CFF)
    .setTitle('🧮 Calculatrice')
    .setDescription(`\`\`\`\n${display || '0'}\n\`\`\``);
}

function buildCalcRows() {
  const buttons = [
    ['C', '±', '%', '÷'],
    ['7', '8', '9', '×'],
    ['4', '5', '6', '−'],
    ['1', '2', '3', '+'],
    ['0', '.', '⌫', '='],
  ];

  return buttons.map(row =>
    new ActionRowBuilder().addComponents(
      row.map(label => {
        const isOp = ['÷', '×', '−', '+', '='].includes(label);
        const isDanger = label === 'C';
        return new ButtonBuilder()
          .setCustomId(`calc_${label}`)
          .setLabel(label)
          .setStyle(isOp ? ButtonStyle.Primary : isDanger ? ButtonStyle.Danger : ButtonStyle.Secondary);
      })
    )
  );
}

export default {
  name: 'calculatrice',
  async execute(message) {
    const sessionId = message.author.id;
    global.calcSessions[sessionId] = { display: '0', expr: '' };

    await message.channel.send({
      embeds: [buildCalcEmbed('0')],
      components: buildCalcRows()
    });
  }
};
