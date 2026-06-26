import { EmbedBuilder } from 'discord.js';
import { getTicket, updateTicket, getGuildConfig } from '../utils/store.js';

export default {
  name: 'close',
  async execute(message, args, client) {
    const ticket = getTicket(message.guild.id, message.channel.id);
    const cfg = getGuildConfig(message.guild.id);
    
    // Vérifie les permissions
    const isStaff = (cfg.ticket?.staffRoleId && message.member.roles.cache.has(cfg.ticket.staffRoleId)) ||
                    (cfg.supportRoles && cfg.supportRoles.some(roleId => message.member.roles.cache.has(roleId))) ||
                    (cfg.closeRoles && cfg.closeRoles.some(roleId => message.member.roles.cache.has(roleId)));
    const isAdmin = message.member.permissions.has('Administrator');
    const isBuyer = global.buyers?.includes(message.author.id);
    const isOwner = message.guild.ownerId === message.author.id;
    const isTicketOwner = ticket && ticket.ownerId === message.author.id;

    // Si c'est un ticket, seul le créateur, staff ou admin peut fermer
    if (ticket) {
      if (!isTicketOwner && !isStaff && !isAdmin && !isBuyer && !isOwner) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Seul le créateur du ticket ou le staff peut fermer ce ticket.')
        ]});
      }
    } else {
      // Si ce n'est pas un ticket, seul staff/admin/buyer/owner peut fermer
      if (!isStaff && !isAdmin && !isBuyer && !isOwner) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Seul le staff peut fermer ce salon.')
        ]});
      }
    }

    // Si c'est un ticket, on le marque comme fermé
    if (ticket) {
      updateTicket(message.guild.id, message.channel.id, { closed: true });
    }

    await message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setDescription(ticket ? '🔒 Ticket fermé. Suppression dans 5 secondes...' : '🔒 Salon fermé. Suppression dans 5 secondes...')
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});

    // 📋 Transcript MP (seulement pour les tickets)
    if (ticket && cfg.ticket?.transcriptDM && ticket.ownerId) {
      try {
        const messages = await message.channel.messages.fetch({ limit: 100 });
        const sorted = [...messages.values()].reverse();
        
        // Génère le HTML
        let html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Transcript - ${message.channel.name}</title>
  <style>
    body { background: #36393f; color: #dcddde; font-family: 'Whitney', 'Helvetica Neue', Helvetica, Arial, sans-serif; margin: 0; padding: 20px; }
    .container { max-width: 800px; margin: 0 auto; background: #2f3136; border-radius: 8px; padding: 20px; }
    .header { border-bottom: 1px solid #202225; padding-bottom: 15px; margin-bottom: 20px; }
    .header h1 { margin: 0; color: #fff; font-size: 24px; }
    .header p { margin: 5px 0 0 0; color: #b9bbbe; font-size: 14px; }
    .message { display: flex; margin-bottom: 15px; }
    .avatar { width: 40px; height: 40px; border-radius: 50%; margin-right: 15px; flex-shrink: 0; }
    .content { flex: 1; }
    .author { font-weight: 600; color: #fff; margin-bottom: 2px; }
    .author .bot { background: #5865f2; color: #fff; font-size: 10px; padding: 2px 4px; border-radius: 3px; margin-left: 5px; }
    .timestamp { color: #72767d; font-size: 12px; margin-left: 5px; }
    .text { color: #dcddde; word-wrap: break-word; }
    .embed { background: #2f3136; border-left: 4px solid #5865f2; padding: 10px; margin-top: 5px; border-radius: 4px; }
    .attachment { color: #00aff4; margin-top: 5px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>📋 Transcript de ticket</h1>
      <p><strong>Serveur:</strong> ${message.guild.name}</p>
      <p><strong>Ticket:</strong> #${message.channel.name}</p>
      <p><strong>Fermé par:</strong> ${message.author.tag}</p>
      <p><strong>Date:</strong> ${new Date().toLocaleString('fr-FR')}</p>
    </div>
`;

        for (const msg of sorted) {
          const avatarUrl = msg.author.displayAvatarURL({ size: 128 });
          const botBadge = msg.author.bot ? '<span class="bot">BOT</span>' : '';
          const timestamp = new Date(msg.createdTimestamp).toLocaleString('fr-FR', { hour: '2-digit', minute: '2-digit' });
          
          html += `    <div class="message">
      <img class="avatar" src="${avatarUrl}" alt="${msg.author.username}">
      <div class="content">
        <div class="author">${msg.author.username}${botBadge} <span class="timestamp">${timestamp}</span></div>
        <div class="text">${msg.content.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>') || '<em>[Aucun contenu texte]</em>'}</div>`;
          
          if (msg.embeds.length > 0) {
            html += `        <div class="embed">[Embed présent]</div>`;
          }
          
          if (msg.attachments.size > 0) {
            for (const att of msg.attachments.values()) {
              html += `        <div class="attachment">📎 <a href="${att.url}" style="color: #00aff4;">${att.name}</a></div>`;
            }
          }
          
          html += `      </div>
    </div>
`;
        }

        html += `  </div>
</body>
</html>`;

        const owner = await client.users.fetch(ticket.ownerId).catch(() => null);
        if (owner) {
          await owner.send({ 
            content: `📋 **Transcript de votre ticket**\n**Serveur:** ${message.guild.name}\n**Ticket:** #${message.channel.name}\n**Fermé par:** ${message.author.tag}`,
            files: [{ attachment: Buffer.from(html, 'utf-8'), name: `transcript-${message.channel.name}.html` }] 
          }).catch(() => {});
        }

        // 📋 Log dans le salon de logs ticket
        const logChannelId = cfg.logs?.ticket;
        if (logChannelId) {
          const logChannel = await message.guild.channels.fetch(logChannelId).catch(() => null);
          if (logChannel && logChannel.isTextBased()) {
            await logChannel.send({
              embeds: [new EmbedBuilder()
                .setColor(0xFF0000)
                .setTitle('🔒 Ticket fermé')
                .addFields(
                  { name: '🎫 Ticket', value: `#${message.channel.name}`, inline: true },
                  { name: '👤 Créateur', value: `<@${ticket.ownerId}>`, inline: true },
                  { name: '🔨 Fermé par', value: `${message.author}`, inline: true },
                  { name: '📂 Catégorie', value: ticket.label || 'N/A', inline: true },
                  { name: '📅 Date', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: false }
                )
                .setTimestamp()
              ],
              files: [{ attachment: Buffer.from(html, 'utf-8'), name: `transcript-${message.channel.name}.html` }]
            }).catch(() => {});
          }
        }
      } catch {}
    }

    setTimeout(() => message.channel.delete().catch(() => {}), 5000);
  }
};


