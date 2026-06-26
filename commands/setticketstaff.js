import { EmbedBuilder } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'setticketstaff',
  async execute(message) {
    if (!message.member.permissions.has('Administrator')) {
      return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('❌ Permission administrateur requise.')] });
    }

    const role = message.mentions.roles.first();
    if (!role) return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('❌ Mentionne un rôle staff.')] });

    const cfg = getGuildConfig(message.guild.id);
    cfg.ticket.staffRoleId = role.id;
    saveGuildConfig(message.guild.id, cfg);

    await message.channel.send(`✅ Rôle staff ticket défini sur ${role}.`);
  }
};


