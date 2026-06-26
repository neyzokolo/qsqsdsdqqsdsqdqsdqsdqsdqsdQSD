import { ChannelType, PermissionFlagsBits, EmbedBuilder } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

// +counter add members | +counter add bots | +counter remove <channelId> | +counter list
export default {
  name: 'counter',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission administrateur requise.')
      ]});
    }

    const guild = message.guild;
    const cfg = getGuildConfig(guild.id);
    if (!cfg.counters) cfg.counters = [];

    const sub = args[0]?.toLowerCase();

    // +counter list
    if (!sub || sub === 'list') {
      if (!cfg.counters.length) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF9900).setDescription('⚠️ Aucun compteur configuré.')
        ]});
      }
      const lines = cfg.counters.map(c => `<#${c.channelId}> — \`${c.type}\``).join('\n');
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('📊 Compteurs actifs')
          .setDescription(lines)
      ]});
    }

    // +counter add <type>
    if (sub === 'add') {
      const type = args[1]?.toLowerCase();
      const TYPES = {
        members: { label: '👥 Membres', getValue: (g) => g.memberCount },
        bots:    { label: '🤖 Bots',    getValue: (g) => g.members.cache.filter(m => m.user.bot).size },
        humans:  { label: '👤 Humains', getValue: (g) => g.members.cache.filter(m => !m.user.bot).size },
      };

      if (!type || !TYPES[type]) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF0000)
            .setDescription('❌ Type invalide.\n`+counter add members` — total membres\n`+counter add humans` — membres humains\n`+counter add bots` — bots')
        ]});
      }

      await guild.members.fetch();
      const value = TYPES[type].getValue(guild);
      const channelName = `${TYPES[type].label}: ${value}`;

      const channel = await guild.channels.create({
        name: channelName,
        type: ChannelType.GuildVoice,
        permissionOverwrites: [
          { id: guild.roles.everyone.id, deny: [PermissionFlagsBits.Connect] }
        ]
      });

      cfg.counters.push({ channelId: channel.id, type });
      saveGuildConfig(guild.id, cfg);

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('📊 Compteur créé')
          .setDescription(`Salon vocal <#${channel.id}> créé avec le compteur \`${type}\`.\nIl se met à jour automatiquement à chaque arrivée/départ.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +counter remove <channelId>
    if (sub === 'remove') {
      const channelId = args[1];
      if (!channelId) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage : `+counter remove <channelId>`')
        ]});
      }

      const idx = cfg.counters.findIndex(c => c.channelId === channelId);
      if (idx === -1) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF9900).setDescription('⚠️ Aucun compteur trouvé avec cet ID.')
        ]});
      }

      cfg.counters.splice(idx, 1);
      saveGuildConfig(guild.id, cfg);

      const ch = guild.channels.cache.get(channelId);
      if (ch) await ch.delete().catch(() => {});

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF).setDescription('✅ Compteur supprimé.')
      ]});
    }

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription('❌ Usage :\n`+counter add members/humans/bots`\n`+counter remove <channelId>`\n`+counter list`')
    ]});
  }
};
