import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';

export default {
  name: 'dmall',
  async execute(message, args) {
    // Vérifie si l'utilisateur est buyer, admin ou owner
    const isBuyer = global.buyers?.includes(message.author.id);
    const isAdmin = message.member.permissions.has(PermissionFlagsBits.Administrator);
    const isOwner = message.guild.ownerId === message.author.id;

    if (!isBuyer && !isAdmin && !isOwner) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission administrateur requise.')
      ]});
    }

    const messageContent = args.join(' ');
    
    if (!messageContent) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000)
          .setTitle('📨 DM All - Envoi massif de messages')
          .setDescription('Envoie un message privé à tous les membres du serveur.')
          .addFields(
            { name: '📝 Usage', value: '`+dmall <message>`', inline: false },
            { name: '💡 Exemple', value: '`+dmall Bonjour à tous ! Nouvelle annonce importante.`', inline: false },
            { name: '⚠️ Important', value: '• Délai de 2 secondes entre chaque envoi\n• Évite le spam et le ban Discord\n• Les membres avec DM fermés seront ignorés', inline: false }
          )
          .setFooter({ text: '© SupremeBots' })
          .setTimestamp()
      ]});
    }

    // Récupère tous les membres
    await message.guild.members.fetch();
    const members = message.guild.members.cache.filter(m => !m.user.bot);

    const confirmMsg = await message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF9900)
        .setTitle('⚠️ Confirmation')
        .setDescription(`Tu es sur le point d'envoyer un message à **${members.size} membre(s)**.\n\n**Message:**\n${messageContent}\n\n**Temps estimé:** ~${Math.ceil(members.size * 2 / 60)} minute(s)`)
        .addFields({ name: '❓ Confirmer ?', value: 'Réagis avec ✅ pour confirmer ou ❌ pour annuler', inline: false })
        .setFooter({ text: 'Tu as 30 secondes pour confirmer' })
    ]});

    await confirmMsg.react('✅');
    await confirmMsg.react('❌');

    const filter = (reaction, user) => {
      return ['✅', '❌'].includes(reaction.emoji.name) && user.id === message.author.id;
    };

    try {
      const collected = await confirmMsg.awaitReactions({ filter, max: 1, time: 30000, errors: ['time'] });
      const reaction = collected.first();

      if (reaction.emoji.name === '❌') {
        return confirmMsg.edit({ embeds: [
          new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Envoi annulé.')
        ]});
      }

      // Confirmation ✅
      await confirmMsg.edit({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('📨 Envoi en cours...')
          .setDescription(`Envoi du message à ${members.size} membre(s).\n\n**Progression:** 0/${members.size}`)
          .setFooter({ text: 'Cela peut prendre plusieurs minutes...' })
      ]});

      let sent = 0;
      let failed = 0;
      let index = 0;

      for (const [, member] of members) {
        index++;
        
        try {
          // Envoie le message avec mention
          await member.send(`${member.user}\n\n${messageContent}`);
          sent++;
        } catch (err) {
          // DM fermés ou autre erreur
          failed++;
        }

        // Mise à jour de la progression toutes les 10 personnes
        if (index % 10 === 0 || index === members.size) {
          await confirmMsg.edit({ embeds: [
            new EmbedBuilder().setColor(0x2B5CFF)
              .setTitle('📨 Envoi en cours...')
              .setDescription(`Envoi du message à ${members.size} membre(s).\n\n**Progression:** ${index}/${members.size}`)
              .addFields(
                { name: '✅ Envoyés', value: `${sent}`, inline: true },
                { name: '❌ Échecs', value: `${failed}`, inline: true }
              )
              .setFooter({ text: 'Cela peut prendre plusieurs minutes...' })
          ]}).catch(() => {});
        }

        // Délai de 2 secondes entre chaque envoi pour éviter le rate limit
        if (index < members.size) {
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
      }

      return confirmMsg.edit({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('✅ Envoi terminé')
          .setDescription(`Le message a été envoyé à tous les membres.`)
          .addFields(
            { name: '✅ Envoyés', value: `${sent}`, inline: true },
            { name: '❌ Échecs', value: `${failed} (DM fermés)`, inline: true },
            { name: '📊 Total', value: `${members.size}`, inline: true }
          )
          .setFooter({ text: `Par ${message.author.tag}` })
          .setTimestamp()
      ]});

    } catch (err) {
      return confirmMsg.edit({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Temps écoulé. Envoi annulé.')
      ]});
    }
  }
};
