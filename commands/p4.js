import { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';

if (!global.p4Sessions) global.p4Sessions = {};

const ROWS = 6, COLS = 7;
const EMPTY = '⬛', P1 = '🔴', P2 = '🟡';

function createBoard() { return Array(ROWS).fill(null).map(() => Array(COLS).fill(null)); }

function dropPiece(board, col, symbol) {
  for (let r = ROWS - 1; r >= 0; r--) {
    if (!board[r][col]) { board[r][col] = symbol; return r; }
  }
  return -1;
}

function checkWinner(board) {
  // Horizontal, vertical, diagonales
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const s = board[r][c];
      if (!s) continue;
      if (c + 3 < COLS && s === board[r][c+1] && s === board[r][c+2] && s === board[r][c+3]) return s;
      if (r + 3 < ROWS && s === board[r+1][c] && s === board[r+2][c] && s === board[r+3][c]) return s;
      if (r + 3 < ROWS && c + 3 < COLS && s === board[r+1][c+1] && s === board[r+2][c+2] && s === board[r+3][c+3]) return s;
      if (r + 3 < ROWS && c - 3 >= 0 && s === board[r+1][c-1] && s === board[r+2][c-2] && s === board[r+3][c-3]) return s;
    }
  }
  if (board[0].every(c => c)) return 'draw';
  return null;
}

function renderBoard(board) {
  return board.map(row => row.map(c => c || EMPTY).join('')).join('\n');
}

function buildColButtons(sessionId, board, disabled = false) {
  const rows = [];
  for (let chunk = 0; chunk < 2; chunk++) {
    const row = new ActionRowBuilder();
    const start = chunk * 4, end = Math.min(start + 4, COLS);
    for (let c = start; c < end; c++) {
      const full = board[0][c] !== null;
      row.addComponents(new ButtonBuilder()
        .setCustomId(`p4_${sessionId}_${c}`)
        .setLabel(`${c + 1}`)
        .setStyle(ButtonStyle.Primary)
        .setDisabled(disabled || full));
    }
    rows.push(row);
  }
  return rows;
}

export default {
  name: 'p4',
  async execute(message, args) {
    const opponent = message.mentions.members.first();
    if (!opponent) return message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Mentionne un membre.\n**Usage:** `+p4 @membre`')] });
    if (opponent.id === message.author.id) return message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Tu ne peux pas jouer contre toi-même.')] });
    if (opponent.user.bot) return message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Tu ne peux pas jouer contre un bot.')] });

    const id = `${message.guild.id}_${Date.now()}`;
    const session = {
      id, board: createBoard(),
      p1: message.author.id, p1Tag: message.author.tag,
      p2: opponent.id, p2Tag: opponent.user.tag,
      turn: message.author.id, winner: null
    };
    global.p4Sessions[id] = session;

    const embed = new EmbedBuilder().setColor(0x2B5CFF)
      .setTitle('🔴🟡 Puissance 4')
      .setDescription(`${P1} **${session.p1Tag}** vs ${P2} **${session.p2Tag}**\n\n${renderBoard(session.board)}\n\nTour de **${session.p1Tag}** (${P1})`)
      .setFooter({ text: 'Choisis une colonne (1-7)' });

    await message.channel.send({ embeds: [embed], components: buildColButtons(id, session.board) });
    setTimeout(() => { delete global.p4Sessions[id]; }, 600000);
  }
};
