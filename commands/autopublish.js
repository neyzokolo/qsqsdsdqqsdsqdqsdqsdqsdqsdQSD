import { ChannelType, PermissionFlagsBits, EmbedBuilder } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

// +autopublish all on/off
// +autopublish on/off #salon
export default {
  name: 'autopublish',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission administrateur requise.')
      ]});
    }

    const guild = message.guild;
    const cfg = getGuildConfig(guild.id);
    if (!cfg.autopublish) cfg.autopublish = [];

    // +autopublish all on/off
    if (args[0]?.toLowerCase() === 'all') {
      const toggle = args[1]?.toLowerCase();
      if (!['on', 'off'].includes(toggle)) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF0000)
            .setDescription('❌ Usage : `+autopublish all on` ou `+autopublish all off`')
        ]});
      }

      if (toggle === 'off') {
        cfg.autopublish = [];
        saveGuildConfig(guild.id, cfg);
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF0000)
            .setTitle('📢 Autopublish désactivé')
            .setDescription('L\'autopublish a été désactivé sur tous les salons.')
        ]});
      }

      // on → fetch tous les salons puis filtre les annonces
      await guild.channels.fetch();
      const newsChannels = guild.channels.cache.filter(c => c.type === ChannelType.GuildAnnouncement);
      if (newsChannels.size === 0) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF9900)
            .setDescription('⚠️ Aucun salon d\'annonces trouvé sur ce serveur.\nAssure-toi que le salon est bien de type **Annonces** dans les paramètres Discord.')
        ]});
      }

      cfg.autopublish = [...new Set([...cfg.autopublish, ...newsChannels.map(c => c.id)])];
      saveGuildConfig(guild.id, cfg);

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('📢 Autopublish activé')
          .setDescription(`Autopublish activé sur **${newsChannels.size}** salon(s) d'annonces.\n${newsChannels.map(c => `<#${c.id}>`).join(', ')}`)
      ]});
    }

    // +autopublish on/off #salon
    const toggle = args[0]?.toLowerCase();
    if (!['on', 'off'].includes(toggle)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription('❌ Usage :\n`+autopublish all on/off`\n`+autopublish on/off #salon`')
      ]});
    }

    const target = message.mentions.channels.first() || guild.channels.cache.get(args[1]);
    if (!target) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription('❌ Mentionne un salon valide. Ex: `+autopublish on #annonces`')
      ]});
    }

    if (target.type !== ChannelType.GuildAnnouncement) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription(`❌ <#${target.id}> n'est pas un salon d'annonces. Seuls les salons de type **Annonces** supportent la publication.`)
      ]});
    }

    if (toggle === 'on') {
      if (cfg.autopublish.includes(target.id)) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF9900)
            .setDescription(`⚠️ L'autopublish est déjà activé sur <#${target.id}>.`)
        ]});
      }
      cfg.autopublish.push(target.id);
      saveGuildConfig(guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('📢 Autopublish activé')
          .setDescription(`L'autopublish est maintenant activé sur <#${target.id}>.`)
      ]});
    }

    // off
    cfg.autopublish = cfg.autopublish.filter(id => id !== target.id);
    saveGuildConfig(guild.id, cfg);
    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setTitle('📢 Autopublish désactivé')
        .setDescription(`L'autopublish a été désactivé sur <#${target.id}>.`)
    ]});
  }
};
