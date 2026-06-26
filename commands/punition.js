import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

const MODULES = ['antiban', 'antikick', 'antichannel', 'antirole', 'antiemote', 'antisticker',
  'antithread', 'antiunban', 'antiupdate', 'antideco', 'antibot', 'createlimit'];

export default {
  name: 'punition',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Administrateur" requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.punitions) cfg.punitions = { default: 'kick' };

    const target = (args[0] || '').toLowerCase();
    const sanction = (args[1] || '').toLowerCase();

    // +punition (sans args) → affiche les punitions actuelles
    if (!target) {
      const lines = MODULES.map(m => {
        const p = cfg.punitions[m] || cfg.punitions.default || 'kick';
        return `\`${m}\` → **${p}**`;
      }).join('\n');

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('⚙️ Punitions Antiraid')
          .setDescription(lines)
          .addFields({ name: 'Punition par défaut', value: `**${cfg.punitions.default || 'kick'}**`, inline: true })
          .setFooter({ text: 'Usage: +punition <all/module> <ban/kick/derank>' })
      ]});
    }

    if (!['ban', 'kick', 'derank'].includes(sanction)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription('❌ Sanction invalide.\n**Usage:** `+punition <all/module> <ban/kick/derank>`\n**Modules:** `' + MODULES.join('`, `') + '`')
      ]});
    }

    // +punition all <sanction>
    if (target === 'all') {
      cfg.punitions.default = sanction;
      for (const m of MODULES) cfg.punitions[m] = sanction;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription(`✅ Tous les modules antiraid utilisent maintenant la punition **${sanction}**.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +punition <module> <sanction>
    if (!MODULES.includes(target)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription(`❌ Module invalide.\n**Modules disponibles:** \`${MODULES.join('`, `')}\``)
      ]});
    }

    cfg.punitions[target] = sanction;
    saveGuildConfig(message.guild.id, cfg);
    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x57F287)
        .setDescription(`✅ Punition de **${target}** définie sur **${sanction}**.`)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
