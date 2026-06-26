import { sendLog } from '../utils/logger.js';

export default {
  name: 'messageUpdate',
  async execute(oldMessage, newMessage) {
    if (!newMessage.guild || newMessage.author?.bot) return;
    if (oldMessage.content === newMessage.content) return;

    await sendLog(
      newMessage.guild, 'msg',
      '✏️ Message modifié',
      `**Auteur:** ${newMessage.author.tag} (<@${newMessage.author.id}>)\n**Salon:** ${newMessage.channel}`,
      [
        { name: 'Avant', value: oldMessage.content?.slice(0, 1024) || '*Vide*', inline: false },
        { name: 'Après', value: newMessage.content?.slice(0, 1024) || '*Vide*', inline: false }
      ]
    );
  }
};
