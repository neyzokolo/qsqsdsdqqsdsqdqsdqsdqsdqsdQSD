import { EmbedBuilder } from 'discord.js';
import { getGuildConfig } from '../utils/store.js';

export default {
  name: 'owners',
  async execute(message) {
    const cfg = getGuildConfig(message.guild.id);
    
    if (!cfg.owners || cfg.owners.length === 0) {
      return message.channel.send({ 
        embeds: [new EmbedBuilder()
          .setColor(0x2B5CFF)
          .setTitle('👑 Owners du serveur')
          .setDescription('Aucun owner ajouté pour le moment.')
          .setFooter({ text: `Utilisez +owner @membre pour ajouter un owner` })
        ] 
      });
    }

    const ownersList = cfg.owners.map((id, index) => `${index + 1}. <@${id}> (\`${id}\`)`).join('\n');

    message.channel.send({ 
      embeds: [new EmbedBuilder()
        .setColor(0x2B5CFF)
        .setTitle('👑 Owners du serveur')
        .setDescription(ownersList)
        .setFooter({ text: `Total: ${cfg.owners.length} owner(s)` })
        .setTimestamp()
      ] 
    });
  }
};
