import { EmbedBuilder } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'owner',
  async execute(message) {
    const member = message.mentions.members.first();
    if (!member) return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('❌ Mentionne un membre.')] });

    // Récupère la config du serveur
    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.owners) cfg.owners = [];
    
    // Vérifie si la personne est déjà owner
    if (cfg.owners.includes(member.id)) {
      return message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF9900).setDescription(`⚠️ ${member.user.username} est déjà owner.`)] });
    }
    
    // Ajoute la personne comme owner local du serveur
    cfg.owners.push(member.id);
    saveGuildConfig(message.guild.id, cfg);
    
    message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription(`👑 ${member.user.username} est maintenant owner et peut utiliser toutes les commandes du bot.`)] });
  }
};
