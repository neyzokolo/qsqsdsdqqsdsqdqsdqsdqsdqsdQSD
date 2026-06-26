import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

const MODULES = [
  { key: 'antiautomod', label: 'Antiautomod' },
  { key: 'antiban',     label: 'Antiban'     },
  { key: 'antibot',     label: 'Antibot'     },
  { key: 'antichannel', label: 'Antichannel' },
  { key: 'antideco',    label: 'Antideco'    },
  { key: 'antiemote',   label: 'Antiemote'   },
  { key: 'antieveryone',label: 'Antieveryone'},
  { key: 'antijoin',    label: 'Antijoin'    },
  { key: 'antikick',    label: 'Antikick'    },
  { key: 'antirank',    label: 'Antirank'    },
  { key: 'antirole',    label: 'Antirole'    },
  { key: 'antisticker', label: 'Antisticker' },
  { key: 'antithread',  label: 'Antithread'  },
  { key: 'antiunban',   label: 'Antiunban'   },
  { key: 'antiupdate',  label: 'Antiupdate'  },
  { key: 'createlimit', label: 'Createlimit' },
];

export default {
  name: 'secur',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Administrateur" requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    const mode = (args[0] || '').toLowerCase();

    // +secur (sans args) → affiche tous les modules
    if (!mode) {
      const col1 = [], col2 = [], col3 = [];
      MODULES.forEach((m, i) => {
        const enabled = cfg[m.key]?.enabled ?? false;
        const max = cfg[m.key]?.max ?? '-';
        const line = `${enabled ? '🟢' : '🔴'} **${m.label}** (max: ${max})`;
        if (i % 3 === 0) col1.push(line);
        else if (i % 3 === 1) col2.push(line);
        else col3.push(line);
      });

      const punDefault = cfg.punitions?.default || 'kick';
      const pingType = cfg.pingraid?.type || 'Aucun';

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('🛡️ Paramètres de sécurité')
          .setDescription(MODULES.map(m => {
            const enabled = cfg[m.key]?.enabled ?? false;
            const max = cfg[m.key]?.max ?? '-';
            const dur = cfg[m.key]?.duration ?? '-';
            return `${enabled ? '🟢' : '🔴'} \`${m.label}\` — max: **${max}** | durée: **${dur}s**`;
          }).join('\n'))
          .addFields(
            { name: '⚔️ Punition par défaut', value: `**${punDefault}**`, inline: true },
            { name: '📢 Pingraid',             value: `**${pingType}**`,   inline: true },
            { name: '🔑 Createlimit',          value: cfg.createlimit?.enabled ? `**${cfg.createlimit.duration}s**` : '🔴 Désactivé', inline: true }
          )
          .setFooter({ text: 'Usage: +secur on/off/max' })
      ]});
    }

    // +secur on → active tous les modules
    if (mode === 'on') {
      for (const m of MODULES) {
        if (!cfg[m.key]) cfg[m.key] = { enabled: false, max: 3, duration: 10 };
        cfg[m.key].enabled = true;
      }
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setTitle('✅ Sécurité activée')
          .setDescription('Tous les modules antiraid ont été **activés**.')
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +secur off → désactive tous les modules
    if (mode === 'off') {
      for (const m of MODULES) {
        if (cfg[m.key]) cfg[m.key].enabled = false;
      }
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setTitle('🔴 Sécurité désactivée')
          .setDescription('Tous les modules antiraid ont été **désactivés**.')
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +secur max <nombre> → change le max de tous les modules
    if (mode === 'max') {
      const val = parseInt(args[1]);
      if (!val || val < 1) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Précise un nombre valide.\n**Usage:** `+secur max <nombre>`')
      ]});
      for (const m of MODULES) {
        if (!cfg[m.key]) cfg[m.key] = { enabled: false, max: val, duration: 10 };
        else cfg[m.key].max = val;
      }
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription(`✅ Maximum de tous les modules fixé à **${val}**.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription('❌ Usage: `+secur` / `+secur on` / `+secur off` / `+secur max <nombre>`')
    ]});
  }
};
