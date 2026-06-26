import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'ratelevel',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Administrateur" requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.ratelevel) cfg.ratelevel = { channels: [], vocal: [] };

    const sub = (args[0] || '').toLowerCase();

    // +ratelevel (sans args) → liste
    if (!sub) {
      const all = [...(cfg.ratelevel.channels || []), ...(cfg.ratelevel.vocal || [])];
      if (!all.length) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF9900)
          .setDescription('⚠️ Aucun rate d\'XP personnalisé.\n**Usage:**\n`+ratelevel message <rate> [#salon]`\n`+ratelevel voc <rate> [#salon]`\n`+ratelevel del <numéro>`')
      ]});

      const lines = all.map((r, i) =>
        `\`${i + 1}\` ${r.channelId ? `<#${r.channelId}>` : 'Global'} — **x${r.rate}** (${r.type === 'vocal' ? '🔊 Vocal' : '💬 Message'})`
      ).join('\n');

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('⚙️ Rate XP personnalisés')
          .setDescription(lines)
          .setFooter({ text: `${all.length} entrée(s)` })
      ]});
    }

    // +ratelevel del <numéro>
    if (sub === 'del') {
      const num = parseInt(args[1]);
      const all = [...(cfg.ratelevel.channels || []), ...(cfg.ratelevel.vocal || [])];
      if (!num || num < 1 || num > all.length) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription(`❌ Numéro invalide (1-${all.length}).`)
      ]});

      const entry = all[num - 1];
      if (entry.type === 'vocal') {
        cfg.ratelevel.vocal = cfg.ratelevel.vocal.filter(r => r.channelId !== entry.channelId);
      } else {
        cfg.ratelevel.channels = cfg.ratelevel.channels.filter(r => r.channelId !== entry.channelId);
      }
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription(`✅ Rate XP supprimé pour ${entry.channelId ? `<#${entry.channelId}>` : 'global'}.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +ratelevel message <rate> [#salon]
    if (sub === 'message') {
      const rate = parseFloat(args[1]);
      if (!rate || rate < 0) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Rate invalide.\n**Usage:** `+ratelevel message <rate> [#salon]`')
      ]});
      const ch = message.mentions.channels.first();
      if (!cfg.ratelevel.channels) cfg.ratelevel.channels = [];
      const existing = cfg.ratelevel.channels.find(r => r.channelId === (ch?.id || null));
      if (existing) existing.rate = rate;
      else cfg.ratelevel.channels.push({ channelId: ch?.id || null, rate, type: 'message' });
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription(`✅ Rate XP message défini sur **x${rate}** pour ${ch ? ch : 'tous les salons'}.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +ratelevel voc <rate> [#salon]
    if (sub === 'voc') {
      const rate = parseFloat(args[1]);
      if (!rate || rate < 0) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Rate invalide.\n**Usage:** `+ratelevel voc <rate> [#salon]`')
      ]});
      const ch = message.mentions.channels.first();
      if (!cfg.ratelevel.vocal) cfg.ratelevel.vocal = [];
      const existing = cfg.ratelevel.vocal.find(r => r.channelId === (ch?.id || null));
      if (existing) existing.rate = rate;
      else cfg.ratelevel.vocal.push({ channelId: ch?.id || null, rate, type: 'vocal' });
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription(`✅ Rate XP vocal défini sur **x${rate}** pour ${ch ? ch : 'tous les salons vocaux'}.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription('❌ Usage:\n`+ratelevel` — liste\n`+ratelevel message <rate> [#salon]`\n`+ratelevel voc <rate> [#salon]`\n`+ratelevel del <numéro>`')
    ]});
  }
};
