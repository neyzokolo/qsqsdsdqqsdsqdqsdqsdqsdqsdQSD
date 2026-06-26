import { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'captcha',
  async execute(message) {
    if (!message.guild) return;
    if (!message.member.permissions.has('Administrator')) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission administrateur requise.')
    ]});

    const channel = message.mentions.channels.first();
    const role = message.mentions.roles.first();
    const cfg = getGuildConfig(message.guild.id);

    if (!channel || !role) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setTitle('🔐 Captcha')
        .setDescription('Usage: `+captcha #salon @role_verifié`\nExemple: `+captcha #verification @Membre`')
    ]});

    cfg.captcha.enabled = true;
    cfg.captcha.channelId = channel.id;
    cfg.captcha.verifiedRoleId = role.id;
    saveGuildConfig(message.guild.id, cfg);

    const embed = new EmbedBuilder()
      .setColor('#2b5cff')
      .setTitle('🔐 Vérification')
      .setDescription('Clique sur le bouton ci-dessous pour vérifier que tu es humain.');

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('captcha_start').setLabel('Vérifier').setStyle(ButtonStyle.Success)
    );

    await channel.send({ embeds: [embed], components: [row] });

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setDescription(`✅ Système captcha configuré dans ${channel} avec le rôle ${role}.`)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};


