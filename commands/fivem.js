import { EmbedBuilder } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'fivem',
  async execute(message, args) {
    if (!message.member.permissions.has('Administrator')) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission administrateur requise.')
    ]});

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.fivem) cfg.fivem = { ip: null, port: null };

    // +fivem <ip:port>
    const input = args[0];

    if (!input) {
      const status = cfg.fivem.ip
        ? `🟢 Connecté: \`${cfg.fivem.ip}:${cfg.fivem.port}\``
        : '🔴 Aucun serveur configuré';

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('🎮 FiveM / RedM')
          .addFields(
            { name: 'Statut', value: status, inline: false },
            { name: 'Usage', value: '`+fivem <ip:port>` → connecter un serveur\n`+fivem off` → déconnecter', inline: false }
          )
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    if (input.toLowerCase() === 'off') {
      cfg.fivem.ip = null;
      cfg.fivem.port = null;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setDescription('✅ Connexion FiveM/RedM supprimée.')
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    const [ip, port] = input.split(':');
    if (!ip || !port) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+fivem <ip:port>` — Ex: `+fivem 51.83.0.1:30120`')
    ]});

    cfg.fivem.ip = ip;
    cfg.fivem.port = port;
    saveGuildConfig(message.guild.id, cfg);

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle('🎮 Connexion FiveM/RedM établie')
        .addFields(
          { name: 'IP', value: `\`${ip}\``, inline: true },
          { name: 'Port', value: `\`${port}\``, inline: true },
          { name: 'Connexion directe', value: `\`connect ${ip}:${port}\``, inline: false }
        )
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};


