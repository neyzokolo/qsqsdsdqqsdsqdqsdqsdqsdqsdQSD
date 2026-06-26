import {
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  ButtonBuilder,
  ButtonStyle
} from 'discord.js';
import { getGuildConfig, getTicket } from './store.js';

export function buildPanel(guildId) {
  const cfg = getGuildConfig(guildId);

  const embed = new EmbedBuilder()
    .setTitle('🎫 Support Tickets')
    .setDescription('Sélectionne une catégorie dans le menu ci-dessous pour ouvrir un ticket.')
    .addFields(
      {
        name: 'Options disponibles',
        value: cfg.ticket.options.length
          ? cfg.ticket.options.map(o => `${o.emoji || '•'} ${o.label} — ${o.description || 'Aucune description'}`).join('\n')
          : 'Aucune option configurée'
      }
    );

  const select = new StringSelectMenuBuilder()
    .setCustomId('ticket_create_select')
    .setPlaceholder('Choisis une catégorie')
    .addOptions(
      cfg.ticket.options.map(opt => {
        const option = {
          label: opt.label.slice(0, 100),
          value: String(opt.value).slice(0, 100),
          description: (opt.description || `Créer un ticket ${opt.label}`).slice(0, 100)
        };
        if (opt.emoji) option.emoji = opt.emoji;
        return option;
      })
    );

  return {
    embeds: [embed],
    components: [new ActionRowBuilder().addComponents(select)]
  };
}

export function buildTicketButtons(guildId, channelId) {
  const ticket = getTicket(guildId, channelId);
  const cfg = getGuildConfig(guildId);
  const showClaim = cfg.ticket.claimButton !== false;
  const showClose = cfg.ticket.closeButton !== false;

  const buttons = [];

  if (showClaim) {
    buttons.push(
      new ButtonBuilder()
        .setCustomId('ticket_claim')
        .setLabel(ticket?.claimedBy ? 'Déjà claim' : 'Claim')
        .setStyle(ButtonStyle.Primary)
        .setDisabled(Boolean(ticket?.claimedBy))
    );
  }

  if (showClose) {
    buttons.push(
      new ButtonBuilder()
        .setCustomId('ticket_close')
        .setLabel('Fermer')
        .setStyle(ButtonStyle.Danger)
    );
  }

  if (!buttons.length) return [];
  return [new ActionRowBuilder().addComponents(...buttons)];
}
