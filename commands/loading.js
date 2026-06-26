import { EmbedBuilder } from 'discord.js';

function buildBar(progress, total = 10) {
  const filled = Math.round((progress / 100) * total);
  const empty = total - filled;
  return '█'.repeat(filled) + '░'.repeat(empty);
}

export default {
  name: 'loading',
  async execute(message, args) {
    const input = args[0];
    if (!input) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Précise une durée.\n**Usage:** `+loading <secondes>` — ex: `+loading 10`')
    ]});

    const seconds = parseInt(input);
    if (!seconds || seconds < 1 || seconds > 60) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Durée invalide (1-60 secondes).')
    ]});

    const steps = Math.min(seconds, 10);
    const interval = (seconds * 1000) / steps;

    const msg = await message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle('⏳ Chargement...')
        .setDescription(`\`${buildBar(0)}\` 0%`)
    ]});

    for (let i = 1; i <= steps; i++) {
      await new Promise(r => setTimeout(r, interval));
      const progress = Math.round((i / steps) * 100);
      const isDone = i === steps;

      await msg.edit({ embeds: [
        new EmbedBuilder().setColor(isDone ? 0x57F287 : 0x2B5CFF)
          .setTitle(isDone ? '✅ Chargement terminé !' : '⏳ Chargement...')
          .setDescription(`\`${buildBar(progress)}\` ${progress}%`)
      ]});
    }
  }
};
