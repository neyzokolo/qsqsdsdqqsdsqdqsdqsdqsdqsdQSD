import { EmbedBuilder, PermissionFlagsBits, ActionRowBuilder, StringSelectMenuBuilder } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

const COLORS = {
  bleu:   '#2B5CFF', rouge:  '#FF0000', vert:   '#57F287',
  orange: '#FF9900', violet: '#9B59B6', rose:   '#FF69B4',
  jaune:  '#FFD700', cyan:   '#00FFFF', blanc:  '#FFFFFF', noir:   '#000000',
};

export default {
  name: 'levelcard',
  async execute(message, args) {
    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.levelcard) cfg.levelcard = { color: '#2B5CFF', background: null };

    const sub = (args[0] || '').toLowerCase();

    if (!sub) {
      const select = new StringSelectMenuBuilder()
        .setCustomId(`levelcard_color_${message.author.id}`)
        .setPlaceholder('Choisir une couleur')
        .addOptions(Object.entries(COLORS).map(([name, hex]) => ({
          label: name.charAt(0).toUpperCase() + name.slice(1),
          value: hex,
          description: hex,
        })));

      return message.channel.send({
        embeds: [
          new EmbedBuilder().setColor(cfg.levelcard.color || 0x2B5CFF)
            .setTitle('🎨 Levelcard')
            .addFields(
              { name: 'Couleur actuelle', value: `\`${cfg.levelcard.color || '#2B5CFF'}\``, inline: true },
              { name: 'Background',       value: cfg.levelcard.background || 'Aucun', inline: true }
            )
            .setDescription('**Usage:**\n`+levelcard color <nom/hex>` — changer la couleur\n`+levelcard bg <url>` — changer le background\n`+levelcard reset` — réinitialiser\n\nOu sélectionne une couleur dans le menu :')
            .setFooter({ text: '© SupremeBots' })
        ],
        components: [new ActionRowBuilder().addComponents(select)]
      });
    }

    if (sub === 'color') {
      const input = args[1]?.toLowerCase();
      if (!input) return message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Précise une couleur.\n**Usage:** `+levelcard color <nom/hex>`')] });
      const color = COLORS[input] || (input.startsWith('#') ? input : `#${input}`);
      cfg.levelcard.color = color;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [new EmbedBuilder().setColor(parseInt(color.replace('#',''), 16)).setDescription(`✅ Couleur de la levelcard définie sur \`${color}\`.`).setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()] });
    }

    if (sub === 'bg') {
      const url = args[1];
      if (!url) return message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Précise une URL.\n**Usage:** `+levelcard bg <url>`')] });
      cfg.levelcard.background = url;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x57F287).setDescription('✅ Background de la levelcard mis à jour.').setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()] });
    }

    if (sub === 'reset') {
      cfg.levelcard = { color: '#2B5CFF', background: null };
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x57F287).setDescription('✅ Levelcard réinitialisée.').setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()] });
    }

    return message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+levelcard color <couleur>` / `+levelcard bg <url>` / `+levelcard reset`')] });
  }
};
