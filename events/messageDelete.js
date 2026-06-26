import { sendLog } from '../utils/logger.js';

export default {
  name: 'messageDelete',
  async execute(message) {
    if (!message.guild || message.author?.bot) return;

    await sendLog(
      message.guild, 'msg',
      '🗑️ Message supprimé',
      `**Auteur:** ${message.author ? `${message.author.tag} (<@${message.author.id}>)` : 'Inconnu'}\n**Salon:** ${message.channel}\n**Contenu:** ${message.content || '*Aucun contenu*'}`
    );
  }
};
