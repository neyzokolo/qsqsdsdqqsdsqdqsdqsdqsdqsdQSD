import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'pingraid',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission "Administrateur" requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.pingraid) cfg.pingraid = { type: null, roleId: null };

    const input = (args[0] || '').toLowerCase();

    if (!input) {
      const current = cfg.pingraid.type
        ? cfg.pingraid.type === 'role'
          ? `<@&${cfg.pingraid.roleId}>`
          : `@${cfg.pingraid.type}`
        : 'Aucun';

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('⚙️ Pingraid')
          .addFields({ name: 'Ping actuel', value: current, inline: true })
          .setDescription('**Usage:** `+pingraid <everyone/here/buyers/owners/role>`\n- `everyone` — mentionne @everyone\n- `here` — mentionne @here\n- `buyers` — mentionne les acheteurs\n- `owners` — mentionne les owners\n- `role` — mentionne un rôle spécifique (ex: `+pingraid role @Staff`)')
          .setFooter({ text: '© SupremeBots' })
      ]});
    }

    const validTypes = ['everyone', 'here', 'buyers', 'owners', 'role'];
    if (!validTypes.includes(input)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription('❌ Type invalide.\n**Usage:** `+pingraid <everyone/here/buyers/owners/role>`')
      ]});
    }

    if (input === 'role') {
      const role = message.mentions.roles.first() || message.guild.roles.cache.get(args[1]);
      if (!role) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setDescription('❌ Mentionne un rôle.\n**Usage:** `+pingraid role @Staff`')
      ]});
      cfg.pingraid.type = 'role';
      cfg.pingraid.roleId = role.id;
      saveGuildConfig(message.guild.id, cfg);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription(`✅ Pingraid défini sur le rôle ${role}.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    cfg.pingraid.type = input;
    cfg.pingraid.roleId = null;
    saveGuildConfig(message.guild.id, cfg);

    const labels = {
      everyone: '@everyone',
      here: '@here',
      buyers: 'les buyers',
      owners: 'les owners'
    };

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x57F287)
        .setDescription(`✅ Pingraid défini sur **${labels[input]}**.`)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};
