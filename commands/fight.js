import { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';

if (!global.fightSessions) global.fightSessions = {};

export default {
  name: 'fight',
  async execute(message, args, client) {
    const opponent = message.mentions.members.first();
    if (!opponent) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Mentionne un membre.\n**Usage:** `+fight @membre`')
    ]});
    if (opponent.id === message.author.id) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Tu ne peux pas te battre contre toi-même.')
    ]});
    if (opponent.user.bot) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Tu ne peux pas défier un bot.')
    ]});

    const sessionId = `${message.guild.id}_${message.author.id}`;
    if (global.fightSessions[sessionId]) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF9900).setDescription('⚠️ Tu as déjà un fight en cours.')
    ]});

    const challenger = { id: message.author.id, tag: message.author.tag, hp: 100, avatar: message.author.displayAvatarURL() };
    const target = { id: opponent.id, tag: opponent.user.tag, hp: 100, avatar: opponent.user.displayAvatarURL() };

    global.fightSessions[sessionId] = { challenger, target, turn: message.author.id, channelId: message.channel.id };

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId(`fight_accept_${sessionId}`).setLabel('✅ Accepter').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId(`fight_decline_${sessionId}`).setLabel('❌ Refuser').setStyle(ButtonStyle.Danger)
    );

    await message.channel.send({
      content: `<@${opponent.id}>`,
      embeds: [
        new EmbedBuilder().setColor(0xFF4444)
          .setTitle('⚔️ Défi de combat !')
          .setDescription(`**${message.author.tag}** défie **${opponent.user.tag}** en combat !\n\n<@${opponent.id}>, acceptes-tu le défi ?`)
          .setFooter({ text: 'Le défi expire dans 30 secondes' })
      ],
      components: [row]
    });

    // Expire après 30s
    setTimeout(() => {
      if (global.fightSessions[sessionId]) {
        delete global.fightSessions[sessionId];
      }
    }, 30000);
  }
};
