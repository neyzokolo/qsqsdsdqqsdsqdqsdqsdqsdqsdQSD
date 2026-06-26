import { ChannelType, PermissionFlagsBits, EmbedBuilder } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'autologs',
  async execute(message) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission administrateur requise.')
    ]});

    const guild = message.guild;

    let category = guild.channels.cache.find(c => c.name === '📊・logs' && c.type === ChannelType.GuildCategory);
    if (!category) {
      category = await guild.channels.create({ name: '📊・logs', type: ChannelType.GuildCategory });
    }

    const permissionOverwrites = [
      {
        id: guild.roles.everyone.id,
        deny: [PermissionFlagsBits.ViewChannel],
      },
      {
        id: guild.members.me.id,
        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages],
      },
    ];

    // Appliquer les perms sur la catégorie
    await category.permissionOverwrites.set(permissionOverwrites);

    async function createChannel(name) {
      let channel = guild.channels.cache.find(c => c.name === name);
      if (!channel) {
        channel = await guild.channels.create({
          name,
          type: ChannelType.GuildText,
          parent: category.id,
          permissionOverwrites,
        });
      } else {
        await channel.permissionOverwrites.set(permissionOverwrites);
      }
      return channel;
    }

    const raidLogs = await createChannel('raid-logs');
    const modLogs = await createChannel('mod-logs');
    const msgLogs = await createChannel('msg-logs');
    const roleLogs = await createChannel('role-logs');
    const voiceLogs = await createChannel('voice-logs');
    const boostLogs = await createChannel('boost-logs');
    const ticketLogs = await createChannel('ticket-logs');

    const cfg = getGuildConfig(guild.id);
    cfg.logs.raid = raidLogs.id;
    cfg.logs.mod = modLogs.id;
    cfg.logs.msg = msgLogs.id;
    cfg.logs.role = roleLogs.id;
    cfg.logs.voice = voiceLogs.id;
    cfg.logs.boost = boostLogs.id;
    cfg.logs.ticket = ticketLogs.id;
    cfg.logs.joinleave = (await createChannel('joinleave-logs')).id;
    saveGuildConfig(guild.id, cfg);

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle('✅ Logs créés')
        .setDescription('Tous les salons de logs ont été créés automatiquement.')
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};


