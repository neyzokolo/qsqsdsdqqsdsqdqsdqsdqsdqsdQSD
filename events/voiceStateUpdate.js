import { sendLog } from '../utils/logger.js';

export default {
  name: 'voiceStateUpdate',
  async execute(oldState, newState) {
    const guild = newState.guild;
    const member = newState.member;
    if (!guild || !member || member.user.bot) return;

    let title, desc;

    if (!oldState.channelId && newState.channelId) {
      title = '🔊 Rejoint un vocal';
      desc = `**Membre:** ${member.user.tag} (<@${member.id}>)\n**Salon:** ${newState.channel}`;
    } else if (oldState.channelId && !newState.channelId) {
      title = '🔇 Quitté un vocal';
      desc = `**Membre:** ${member.user.tag} (<@${member.id}>)\n**Salon:** ${oldState.channel}`;
    } else if (oldState.channelId !== newState.channelId) {
      title = '🔀 Déplacé dans un vocal';
      desc = `**Membre:** ${member.user.tag} (<@${member.id}>)\n**De:** ${oldState.channel}\n**Vers:** ${newState.channel}`;
    } else {
      return;
    }

    await sendLog(guild, 'voice', title, desc);
  }
};
