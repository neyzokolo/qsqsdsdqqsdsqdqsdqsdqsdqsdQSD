import { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle } from 'discord.js';

if (!global.penduSessions) global.penduSessions = {};

const WORDS = {
  nature:  ['foret', 'montagne', 'riviere', 'volcan', 'desert', 'cascade', 'prairie', 'glacier', 'savane', 'toundra'],
  sport:   ['football', 'basketball', 'natation', 'cyclisme', 'tennis', 'volleyball', 'handball', 'boxe', 'judo', 'rugby'],
  camping: ['tente', 'sac de couchage', 'boussole', 'lampe torche', 'gourde', 'bivouac', 'randonnee', 'feu de camp', 'hamac', 'couteau'],
  fruit:   ['mangue', 'framboise', 'ananas', 'pastèque', 'cerise', 'grenade', 'papaye', 'litchi', 'kiwi', 'abricot'],
  discord: ['serveur', 'webhook', 'nitro', 'booster', 'moderateur', 'categorie', 'integration', 'permission', 'mention', 'reaction'],
  hiver:   ['bonhomme de neige', 'patinage', 'avalanche', 'blizzard', 'igloo', 'stalactite', 'verglas', 'mitaines', 'traineau', 'givre'],
  pokemon: ['pikachu', 'dracaufeu', 'bulbizarre', 'carapuce', 'mewtwo', 'ronflex', 'evoli', 'salamèche', 'magicarpe', 'gengar'],
  hard:    ['chrysantheme', 'anticonstitutionnellement', 'prestidigitateur', 'perpendiculaire', 'extraordinaire', 'vraisemblablement', 'imperceptible', 'incomprehensible', 'bouleversement', 'perfectionniste'],
};

const HANGMAN = [
  '```\n  +---+\n  |   |\n      |\n      |\n      |\n      |\n=========```',
  '```\n  +---+\n  |   |\n  O   |\n      |\n      |\n      |\n=========```',
  '```\n  +---+\n  |   |\n  O   |\n  |   |\n      |\n      |\n=========```',
  '```\n  +---+\n  |   |\n  O   |\n /|   |\n      |\n      |\n=========```',
  '```\n  +---+\n  |   |\n  O   |\n /|\\  |\n      |\n      |\n=========```',
  '```\n  +---+\n  |   |\n  O   |\n /|\\  |\n /    |\n      |\n=========```',
  '```\n  +---+\n  |   |\n  O   |\n /|\\  |\n / \\  |\n      |\n=========```',
];

function buildEmbed(session) {
  const display = session.word.split('').map(c => c === ' ' ? ' ' : (session.guessed.includes(c) ? c : '_')).join(' ');
  const wrong = session.errors;
  const color = wrong >= 6 ? 0xFF0000 : wrong >= 4 ? 0xFF9900 : 0x2B5CFF;

  return new EmbedBuilder().setColor(color)
    .setTitle(`🎯 Pendu — Catégorie: ${session.category}`)
    .setDescription(`${HANGMAN[wrong]}\n**Mot:** \`${display}\`\n\n❌ Erreurs (${wrong}/6): ${session.wrongLetters.join(' ') || 'Aucune'}\n✅ Lettres trouvées: ${session.guessed.filter(l => session.word.includes(l)).join(' ') || 'Aucune'}`)
    .setFooter({ text: `Clique sur "Proposer une lettre" pour jouer • ${session.playerTag}` });
}

export default {
  name: 'pendu',
  async execute(message, args) {
    const category = (args[0] || '').toLowerCase();
    if (!WORDS[category]) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription(`❌ Catégorie invalide.\n**Catégories:** ${Object.keys(WORDS).map(k => `\`${k}\``).join(', ')}`)
    ]});

    const words = WORDS[category];
    const word = words[Math.floor(Math.random() * words.length)].toLowerCase();
    const id = `${message.author.id}_${Date.now()}`;

    global.penduSessions[id] = {
      id, word, category, guessed: [], wrongLetters: [], errors: 0,
      playerId: message.author.id, playerTag: message.author.tag, over: false
    };

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId(`pendu_guess_${id}`).setLabel('✏️ Proposer une lettre').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId(`pendu_word_${id}`).setLabel('💡 Deviner le mot').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId(`pendu_quit_${id}`).setLabel('🚪 Abandonner').setStyle(ButtonStyle.Danger),
    );

    await message.channel.send({ embeds: [buildEmbed(global.penduSessions[id])], components: [row] });
    setTimeout(() => { delete global.penduSessions[id]; }, 300000);
  }
};
