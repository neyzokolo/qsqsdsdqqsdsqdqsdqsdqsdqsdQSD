import {
  EmbedBuilder,
  PermissionFlagsBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle
} from 'discord.js';

if (!global.giveaways) global.giveaways = {};
if (!global.giveawaySetups) global.giveawaySetups = {};

function parseDuration(str) {
  const match = str?.match(/^(\d+)(s|m|h|d)$/i);
  if (!match) return null;
  const val = parseInt(match[1]);
  const unit = match[2].toLowerCase();
  const mult = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
  return val * mult[unit];
}

function formatDuration(ms) {
  if (!ms) return 'aucune';
  const d = Math.floor(ms / 86400000);
  const h = Math.floor((ms % 86400000) / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  if (d > 0) return `${d}j ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

export function buildSetupEmbed(setup, guild) {
  const channel = setup.channelId ? guild.channels.cache.get(setup.channelId) : null;
  return new EmbedBuilder()
    .setColor(0x2B5CFF)
    .setTitle('Paramètre du giveaway')
    .addFields(
      { name: 'Gain',    value: setup.prize   || 'aucun',  inline: true },
      { name: 'Durée',   value: formatDuration(setup.duration), inline: true },
      { name: 'Salon',   value: channel ? `<#${channel.id}>` : 'aucun', inline: true },
      { name: 'Emoji',   value: setup.emoji   || '🎉',     inline: true },
      { name: 'Nombre de gagnants', value: `${setup.winners || 1}`, inline: true }
    )
    .setFooter({ text: '© SupremeBots' });
}

export function buildSetupComponents(setupId) {
  const select = new StringSelectMenuBuilder()
    .setCustomId(`gw_setup_select_${setupId}`)
    .setPlaceholder('Clique ici pour configurer le giveaway')
    .addOptions([
      { label: 'Modifier le gain',              value: 'prize',   emoji: '🎁' },
      { label: 'Modifier la durée',             value: 'duration', emoji: '🕐' },
      { label: 'Modifier le salon',             value: 'channel', emoji: '📍' },
      { label: 'Modifier le nombre de gagnants', value: 'winners', emoji: '1️⃣' },
      { label: 'Modifier l\'emote',             value: 'emoji',   emoji: '🎉' },
    ]);

  const validate = new ButtonBuilder()
    .setCustomId(`gw_setup_validate_${setupId}`)
    .setLabel('✅ Valider')
    .setStyle(ButtonStyle.Success);

  return [
    new ActionRowBuilder().addComponents(select),
    new ActionRowBuilder().addComponents(validate)
  ];
}

export function buildGiveawayEmbed(gw) {
  return new EmbedBuilder()
    .setColor(0x2B5CFF)
    .setTitle(`${gw.emoji || '🎉'} ${gw.prize}`)
    .setDescription(
      `Clique sur le bouton ${gw.emoji || '🎉'} pour participer !\n\n` +
      `**Gagnants:** ${gw.winners}\n` +
      `**Fin:** <t:${Math.floor(gw.endsAt / 1000)}:R>\n` +
      `**Participants:** ${gw.entries.length}\n` +
      `**Organisé par:** <@${gw.hostId}>`
    )
    .setFooter({ text: `${gw.winners} gagnant(s) • Se termine` })
    .setTimestamp(gw.endsAt);
}

export function buildGiveawayRow(gwId, ended = false) {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`gw_join_${gwId}`)
      .setLabel('🎉')
      .setStyle(ButtonStyle.Primary)
      .setDisabled(ended)
  );
}

export async function endGiveaway(client, gwId) {
  const gw = global.giveaways[gwId];
  if (!gw || gw.ended) return;
  gw.ended = true;

  const channel = await client.channels.fetch(gw.channelId).catch(() => null);
  if (!channel) return;
  const msg = await channel.messages.fetch(gw.messageId).catch(() => null);
  if (!msg) return;

  let winnerIds = [];
  if (gw.entries.length > 0) {
    const shuffled = [...gw.entries].sort(() => Math.random() - 0.5);
    winnerIds = shuffled.slice(0, Math.min(gw.winners, shuffled.length));
  }

  const winnerMentions = winnerIds.length > 0
    ? winnerIds.map(id => `<@${id}>`).join(', ')
    : 'Aucun participant';

  const endEmbed = new EmbedBuilder()
    .setColor(0xFF0000)
    .setTitle(`🎉 ${gw.prize} — Terminé`)
    .setDescription(
      `**Gagnant(s):** ${winnerMentions}\n` +
      `**Participants:** ${gw.entries.length}\n` +
      `**Organisé par:** <@${gw.hostId}>`
    )
    .setFooter({ text: 'Giveaway terminé' })
    .setTimestamp();

  await msg.edit({ embeds: [endEmbed], components: [buildGiveawayRow(gwId, true)] });

  if (winnerIds.length > 0) {
    await channel.send({ content: `🎉 Félicitations ${winnerMentions} ! Vous avez gagné **${gw.prize}** !` });
  } else {
    await channel.send({ content: `😔 Personne n'a participé au giveaway **${gw.prize}**.` });
  }
}

export default {
  name: 'giveaway',
  async execute(message, args, client) {
    if (!message.member.permissions.has(PermissionFlagsBits.ManageMessages)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Gérer les messages" requise.')
      ]});
    }

    const sub = args[0]?.toLowerCase();

    // +giveaway list
    if (sub === 'list') {
      const list = Object.values(global.giveaways).filter(g => g.guildId === message.guild.id);
      if (!list.length) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF9900).setDescription('⚠️ Aucun giveaway actif.')
      ]});
      const desc = list.map(g =>
        `**${g.prize}** — ${g.ended ? '🏁 Terminé' : `<t:${Math.floor(g.endsAt / 1000)}:R>`} — ID: \`${g.messageId}\``
      ).join('\n');
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF).setTitle('🎉 Giveaways').setDescription(desc)
      ]});
    }

    // +giveaway end <messageID>
    if (sub === 'end') {
      const gw = global.giveaways[args[1]];
      if (!gw || gw.guildId !== message.guild.id) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Giveaway introuvable.')
      ]});
      clearTimeout(gw.timeout);
      await endGiveaway(client, args[1]);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287).setDescription('✅ Giveaway terminé manuellement.')
      ]});
    }

    // +giveaway reroll <messageID>
    if (sub === 'reroll') {
      const gw = global.giveaways[args[1]];
      if (!gw || !gw.ended || gw.guildId !== message.guild.id) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Giveaway introuvable ou pas encore terminé.')
      ]});
      if (!gw.entries.length) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF9900).setDescription('⚠️ Aucun participant.')
      ]});
      const newWinners = [...gw.entries].sort(() => Math.random() - 0.5)
        .slice(0, Math.min(gw.winners, gw.entries.length)).map(id => `<@${id}>`).join(', ');
      return message.channel.send({ content: `🎉 Nouveau(x) gagnant(s) pour **${gw.prize}** : ${newWinners} !` });
    }

    // +giveaway delete <messageID>
    if (sub === 'delete') {
      const gw = global.giveaways[args[1]];
      if (!gw || gw.guildId !== message.guild.id) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Giveaway introuvable.')
      ]});
      clearTimeout(gw.timeout);
      const ch = await client.channels.fetch(gw.channelId).catch(() => null);
      if (ch) { const m = await ch.messages.fetch(args[1]).catch(() => null); if (m) await m.delete().catch(() => {}); }
      delete global.giveaways[args[1]];
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287).setDescription('✅ Giveaway supprimé.')
      ]});
    }

    // +giveaway pause/unpause <messageID>
    if (sub === 'pause' || sub === 'unpause') {
      const gw = global.giveaways[args[1]];
      if (!gw || gw.guildId !== message.guild.id) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Giveaway introuvable.')
      ]});
      if (sub === 'pause') {
        gw.paused = true;
        clearTimeout(gw.timeout);
        return message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF9900).setDescription('⏸️ Giveaway mis en pause.')] });
      } else {
        gw.paused = false;
        const remaining = gw.endsAt - Date.now();
        if (remaining > 0) gw.timeout = setTimeout(() => endGiveaway(client, args[1]), remaining);
        return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x57F287).setDescription('▶️ Giveaway repris.')] });
      }
    }

    // +giveaway reset
    if (sub === 'reset') {
      Object.keys(global.giveaways).filter(id => global.giveaways[id].guildId === message.guild.id).forEach(id => {
        clearTimeout(global.giveaways[id].timeout);
        delete global.giveaways[id];
      });
      return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x57F287).setDescription('✅ Tous les giveaways réinitialisés.')] });
    }

    // +giveaway (sans args) → panneau de configuration
    const setupId = message.id;
    global.giveawaySetups[setupId] = {
      guildId: message.guild.id,
      authorId: message.author.id,
      channelId: message.channel.id,
      prize: null,
      duration: null,
      winners: 1,
      emoji: '🎉',
      client
    };

    const panel = await message.channel.send({
      embeds: [buildSetupEmbed(global.giveawaySetups[setupId], message.guild)],
      components: buildSetupComponents(setupId)
    });

    global.giveawaySetups[setupId].panelId = panel.id;
  }
};
