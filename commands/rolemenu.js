import {
  PermissionFlagsBits, EmbedBuilder,
  ActionRowBuilder, ButtonBuilder, ButtonStyle,
  StringSelectMenuBuilder, ModalBuilder,
  TextInputBuilder, TextInputStyle
} from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

// +rolemenu              → crée un nouveau menu dans le salon courant
// +rolemenu <messageID>  → modifie un menu existant
export default {
  name: 'rolemenu',
  async execute(message, args, client) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission administrateur requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.roleMenus) cfg.roleMenus = {};

    const messageId = args[0];

    // Modification d'un menu existant
    if (messageId) {
      const existing = cfg.roleMenus[messageId];
      if (!existing) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF0000)
            .setDescription(`❌ Aucun menu de rôles trouvé avec l'ID \`${messageId}\`.`)
        ]});
      }
      return sendConfigPanel(message, cfg, messageId, existing);
    }

    // Création d'un nouveau menu
    const menuData = { channelId: message.channel.id, title: '🎭 Menu de rôles', description: 'Sélectionne un rôle ci-dessous.', roles: [], type: 'button' };
    const panel = await message.channel.send({ embeds: [buildPreviewEmbed(menuData)], components: buildConfigComponents(null) });

    cfg.roleMenus[panel.id] = { ...menuData, panelMessageId: panel.id };
    saveGuildConfig(message.guild.id, cfg);

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setDescription(`✅ Menu créé. Utilise les boutons ci-dessus pour le configurer.\nID du menu : \`${panel.id}\``)
    ]});
  }
};

export function buildPreviewEmbed(menuData) {
  const embed = new EmbedBuilder().setColor(0x2B5CFF)
    .setTitle(menuData.title)
    .setDescription(menuData.description || 'Sélectionne un rôle.');
  if (menuData.roles?.length) {
    embed.addFields({ name: 'Rôles disponibles', value: menuData.roles.map(r => `<@&${r.id}> — ${r.label || r.id}`).join('\n') });
  }
  return embed;
}

export function buildConfigComponents(menuId) {
  return [
    new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId(`rm_edit_title_${menuId || 'new'}`).setLabel('✏️ Titre').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId(`rm_add_role_${menuId || 'new'}`).setLabel('➕ Ajouter rôle').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId(`rm_remove_role_${menuId || 'new'}`).setLabel('➖ Retirer rôle').setStyle(ButtonStyle.Danger),
      new ButtonBuilder().setCustomId(`rm_publish_${menuId || 'new'}`).setLabel('📤 Publier').setStyle(ButtonStyle.Success),
    )
  ];
}

async function sendConfigPanel(message, cfg, messageId, menuData) {
  return message.channel.send({
    embeds: [new EmbedBuilder().setColor(0x2B5CFF)
      .setTitle(`⚙️ Modifier le menu \`${messageId}\``)
      .setDescription(
        `**Titre :** ${menuData.title}\n` +
        `**Rôles :** ${menuData.roles?.length ? menuData.roles.map(r => `<@&${r.id}>`).join(', ') : 'Aucun'}`
      )],
    components: buildConfigComponents(messageId)
  });
}
