import { EmbedBuilder } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'unowner',
  async execute(message) {
    const member = message.mentions.members.first();
    if (!member) return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('❌ Mentionne un membre.')] });

    // Vérifie que ce n'est pas le propriétaire du serveur
    if (member.id === message.guild.ownerId) {
      return message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Impossible de retirer le propriétaire du serveur.')] });
    }

    // Récupère la config du serveur
    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.owners) cfg.owners = [];
    
    // Vérifie si la personne est owner
    const ownerIndex = cfg.owners.indexOf(member.id);
    if (ownerIndex === -1) {
      return message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription(`❌ ${member.user.username} n'est pas owner.`)] });
    }
    
    // Retire la personne de la liste des owners
    cfg.owners.splice(ownerIndex, 1);
    saveGuildConfig(message.guild.id, cfg);
    
    message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription(`✅ ${member.user.username} n'est plus owner et n'a plus accès aux commandes du bot.`)] });
  }
};
