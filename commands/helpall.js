import { EmbedBuilder } from 'discord.js';

const CATEGORIES = {
  '👑 Propriétaire': ['buyer', 'unbuyer', 'change', 'listoff', 'lockjeton'],
  '🤖 Bot Control': ['bl', 'blinfo', 'bl-logs', 'compet', 'custom', 'dnd', 'idle', 'invisible', 'invite', 'leave', 'listen', 'mainprefix', 'mp', 'online', 'playto', 'remove-activity', 'revive', 'say', 'serverlist', 'set', 'stream', 'theme', 'unbl', 'watch'],
  '🛡️ Antiraid': ['antiautomod', 'antiban', 'antibot', 'antichannel', 'antideco', 'antiemote', 'antieveryone', 'antijoin', 'antikick', 'antirank', 'antirole', 'antisticker', 'antithread', 'antiunban', 'antiupdate', 'createlimit', 'pingraid', 'punition', 'secur', 'unwl', 'wl'],
  '👮 Modération': ['addrole', 'ban', 'baninfo', 'banlist', 'clear', 'delrole', 'derank', 'kick', 'lock', 'mute', 'sanctions', 'temprole', 'unban', 'unlock', 'unmute', 'voicemove', 'warn'],
  '🔧 Mod Settings': ['antilink', 'antirank', 'antispam', 'automods', 'captcha', 'hidereply', 'prefix', 'public', 'settings'],
  '📜 Logs': ['autologs', 'boostlogs', 'captchalogs', 'modlogs', 'msglogs', 'raidlogs', 'rolelogs', 'voicelogs'],
  '⚙️ Server Config': ['add', 'autopublish', 'autoperm', 'close', 'counter', 'del', 'modmail', 'perm', 'rename', 'rolemenu', 'showpic', 'slowmode', 'soutien', 'ticket', 'piconly'],
  '🗂️ Server Gestion': ['addemoji', 'addsticker', 'autoreact', 'backup', 'bringall', 'clearwb', 'embed', 'giveaway', 'gperm', 'massiverole', 'openmodmail', 'renew', 'sync', 'unmassiverole'],
  '🔨 Utilitaire': ['banner', 'boosters', 'calculatrice', 'changelog', 'clearprevname', 'help', 'helpall', 'loading', 'lrm', 'mybots', 'pic', 'prevname', 'serverinfo', 'speed', 'stats', 'support', 'lookup', 'vc', 'wiki'],
  '✉️ Invites Tracker': ['joinrole', 'ghostjoin', 'givebonus', 'invites', 'join-embed', 'joinchannel', 'joindm', 'joinmessage', 'joinsettings', 'leaderboard', 'leave-embed', 'leavechannel', 'leavemessage', 'delbonus', 'resetinvite', 'rewardrole', 'rrcreate', 'rredit', 'rrdelete'],
  '📈 Leveling': ['leaderboard', 'levelcard', 'levelboard', 'levelconfig', 'levelinfo', 'leveling', 'level', 'ratelevel', 'rolelevel', 'xp'],
  '🎮 Jeux': ['fight', 'morpion', 'p4', 'pendu', 'pierre', 'snake'],
};

export default {
  name: 'helpall',
  async execute(message, args) {
    const page = Math.max(1, parseInt(args[0]) || 1);
    const entries = Object.entries(CATEGORIES);
    const perPage = 4;
    const totalPages = Math.ceil(entries.length / perPage);
    const slice = entries.slice((page - 1) * perPage, page * perPage);

    const embed = new EmbedBuilder()
      .setColor(0x2B5CFF)
      .setTitle('📘 Toutes les commandes')
      .setFooter({ text: `Page ${page}/${totalPages} • +helpall <page>` })
      .setTimestamp();

    for (const [cat, cmds] of slice) {
      embed.addFields({
        name: cat,
        value: cmds.map(c => `\`+${c}\``).join(' '),
        inline: false
      });
    }

    return message.channel.send({ embeds: [embed] });
  }
};
