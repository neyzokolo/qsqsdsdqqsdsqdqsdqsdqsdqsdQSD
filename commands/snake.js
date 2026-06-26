import { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';

if (!global.snakeSessions) global.snakeSessions = {};

const COLS = 8, ROWS = 8;
const EMPTY = '⬛', SNAKE = '🟩', HEAD = '🐍', FOOD = '🍎';

function createGame() {
  const snake = [{ x: 3, y: 3 }, { x: 2, y: 3 }];
  const food = spawnFood(snake);
  return { snake, food, dir: { x: 1, y: 0 }, score: 0, over: false };
}

function spawnFood(snake) {
  let pos;
  do { pos = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) }; }
  while (snake.some(s => s.x === pos.x && s.y === pos.y));
  return pos;
}

function renderBoard(game) {
  const grid = Array(ROWS).fill(null).map(() => Array(COLS).fill(EMPTY));
  game.snake.forEach((s, i) => { if (s.y >= 0 && s.y < ROWS && s.x >= 0 && s.x < COLS) grid[s.y][s.x] = i === 0 ? HEAD : SNAKE; });
  if (game.food) grid[game.food.y][game.food.x] = FOOD;
  return grid.map(row => row.join('')).join('\n');
}

function buildControls(sessionId, disabled = false) {
  return [
    new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId(`snake_${sessionId}_up`).setLabel('⬆️').setStyle(ButtonStyle.Secondary).setDisabled(disabled),
    ),
    new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId(`snake_${sessionId}_left`).setLabel('⬅️').setStyle(ButtonStyle.Secondary).setDisabled(disabled),
      new ButtonBuilder().setCustomId(`snake_${sessionId}_down`).setLabel('⬇️').setStyle(ButtonStyle.Secondary).setDisabled(disabled),
      new ButtonBuilder().setCustomId(`snake_${sessionId}_right`).setLabel('➡️').setStyle(ButtonStyle.Secondary).setDisabled(disabled),
    ),
  ];
}

export default {
  name: 'snake',
  async execute(message) {
    const id = `${message.author.id}_${Date.now()}`;
    const game = createGame();
    global.snakeSessions[id] = { ...game, playerId: message.author.id, playerTag: message.author.tag };

    const embed = new EmbedBuilder().setColor(0x57F287)
      .setTitle('🐍 Snake')
      .setDescription(`${renderBoard(game)}\n\n**Score:** ${game.score}`)
      .setFooter({ text: `${message.author.tag} • Utilise les flèches pour jouer` });

    await message.channel.send({ embeds: [embed], components: buildControls(id) });
    setTimeout(() => { delete global.snakeSessions[id]; }, 300000);
  }
};
