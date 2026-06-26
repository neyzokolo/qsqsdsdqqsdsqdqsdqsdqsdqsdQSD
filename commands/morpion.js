import { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';

if (!global.morpionSessions) global.morpionSessions = {};

function checkWinner(board) {
  const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  for (const [a,b,c] of wins) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
  }
  return board.every(c => c) ? 'draw' : null;
}

function buildBoard(session) {
  const symbols = { X: '❌', O: '⭕', null: '⬜' };
  const rows = [];
  for (let r = 0; r < 3; r++) {
    const row = new ActionRowBuilder();
    for (let c = 0; c < 3; c++) {
      const idx = r * 3 + c;
      const val = session.board[idx];
      row.addComponents(
        new ButtonBuilder()
          .setCustomId(`morpion_${session.id}_${idx}`)
          .setLabel(val ? (val === 'X' ? '❌' : '⭕') : '⬜')
          .setStyle(val === 'X' ? ButtonStyle.Danger : val === 'O' ? ButtonStyle.Primary : ButtonStyle.Secondary)
          .setDisabled(!!val || !!session.winner)
      );
    }
    rows.push(row);
  }
  return rows;
}

function buildEmbed(session) {
  const current = session.turn === session.playerX ? session.playerXTag : session.playerOTag;
  let desc = session.winner
    ? session.winner === 'draw' ? '🤝 Match nul !'
      : `🏆 **${session.winner === 'X' ? session.playerXTag : session.playerOTag}** a gagné !`
    : `Tour de **${current}** (${session.turn === session.playerX ? '❌' : '⭕'})`;

  return new EmbedBuilder().setColor(0x2B5CFF)
    .setTitle('⭕❌ Morpion')
    .setDescription(`❌ ${session.playerXTag} vs ⭕ ${session.playerOTag}\n\n${desc}`);
}

export default {
  name: 'morpion',
  async execute(message, args) {
    const opponent = message.mentions.members.first();
    if (!opponent) return message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Mentionne un membre.\n**Usage:** `+morpion @membre`')] });
    if (opponent.id === message.author.id) return message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Tu ne peux pas jouer contre toi-même.')] });
    if (opponent.user.bot) return message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Tu ne peux pas jouer contre un bot.')] });

    const id = `${message.guild.id}_${Date.now()}`;
    const session = {
      id, board: Array(9).fill(null),
      playerX: message.author.id, playerXTag: message.author.tag,
      playerO: opponent.id, playerOTag: opponent.user.tag,
      turn: message.author.id, winner: null
    };
    global.morpionSessions[id] = session;

    await message.channel.send({ embeds: [buildEmbed(session)], components: buildBoard(session) });

    setTimeout(() => { delete global.morpionSessions[id]; }, 300000);
  }
};
