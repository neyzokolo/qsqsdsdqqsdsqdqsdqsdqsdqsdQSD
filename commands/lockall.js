import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';

export default {
  name: 'lockall',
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

    const sub = args[0]?.toLowerCase();

    // +lockall lock @role #salon1 #salon2 → Verrouille tous les salons SAUF ceux mentionnés
    if (sub === 'lock' || !sub) {
      const role = message.mentions.roles.first();
      
      if (!role) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF0000)
            .setDescription('❌ Usage: `+lockall lock @role #salon1 #salon2 ...`\n\nExemple: `+lockall lock @Vérifié #règles #vérification`\n\n**Les salons mentionnés resteront visibles pour @everyone**')
        ]});
      }

      // Récupère les salons à garder visibles pour @everyone
      const exceptChannels = message.mentions.channels;

      await message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF9900)
          .setTitle('🔒 Verrouillage en cours...')
          .setDescription(`Verrouillage de tous les salons pour @everyone.\n\n✅ Salons visibles pour tous: ${exceptChannels.size > 0 ? exceptChannels.map(c => c).join(', ') : 'Aucun'}\n🔒 Autres salons: Visibles uniquement pour ${role}`)
          .setFooter({ text: 'Cela peut prendre quelques secondes...' })
      ]});

      let locked = 0;
      let kept = 0;
      let failed = 0;

      // Parcourt tous les salons
      for (const [, channel] of message.guild.channels.cache) {
        try {
          // Ignore les catégories
          if (channel.type === 4) continue;

          // Si le salon est dans les exceptions, on le garde visible pour @everyone
          if (exceptChannels.has(channel.id)) {
            await channel.permissionOverwrites.edit(message.guild.roles.everyone, {
              ViewChannel: true
            });
            kept++;
          } else {
            // Sinon, on le cache pour @everyone
            await channel.permissionOverwrites.edit(message.guild.roles.everyone, {
              ViewChannel: false
            });

            // Et on le rend visible pour le rôle spécifié
            await channel.permissionOverwrites.edit(role, {
              ViewChannel: true
            });
            locked++;
          }
        } catch (err) {
          failed++;
          console.error(`[LOCKALL] Erreur sur ${channel.name}:`, err.message);
        }
      }

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('🔒 Verrouillage terminé')
          .setDescription(`Configuration des permissions terminée !`)
          .addFields(
            { name: '🔒 Salons verrouillés', value: `${locked} (visibles uniquement pour ${role})`, inline: false },
            { name: '✅ Salons publics', value: `${kept} (visibles pour @everyone)`, inline: false },
            { name: '❌ Échecs', value: `${failed}`, inline: false }
          )
          .setFooter({ text: `Par ${message.author.tag}` })
          .setTimestamp()
      ]});
    }

    // +lockall unlock → Déverrouille tous les salons pour @everyone
    if (sub === 'unlock') {
      await message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF9900)
          .setTitle('🔓 Déverrouillage en cours...')
          .setDescription('Déverrouillage de tous les salons pour @everyone.')
          .setFooter({ text: 'Cela peut prendre quelques secondes...' })
      ]});

      let unlocked = 0;
      let failed = 0;

      // Parcourt tous les salons
      for (const [, channel] of message.guild.channels.cache) {
        try {
          // Ignore les catégories
          if (channel.type === 4) continue;

          // Redonne la permission de voir le salon à @everyone
          await channel.permissionOverwrites.edit(message.guild.roles.everyone, {
            ViewChannel: true
          });

          unlocked++;
        } catch (err) {
          failed++;
          console.error(`[LOCKALL] Erreur sur ${channel.name}:`, err.message);
        }
      }

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('🔓 Déverrouillage terminé')
          .setDescription('Tous les salons ont été déverrouillés pour @everyone.')
          .addFields(
            { name: '✅ Salons déverrouillés', value: `${unlocked}`, inline: true },
            { name: '❌ Échecs', value: `${failed}`, inline: true }
          )
          .setFooter({ text: `Par ${message.author.tag}` })
          .setTimestamp()
      ]});
    }

    // Usage
    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle('🔒 Lockall - Verrouillage des salons')
        .setDescription('Verrouille ou déverrouille tous les salons du serveur.')
        .addFields(
          { name: '📝 Commandes', value: '`+lockall lock @role` - Verrouille tous les salons (seul le rôle peut voir)\n`+lockall unlock` - Déverrouille tous les salons', inline: false },
          { name: '💡 Exemple', value: '`+lockall lock @Vérifié`\nTous les salons seront invisibles pour @everyone, sauf pour ceux qui ont le rôle @Vérifié', inline: false }
        )
        .setFooter({ text: '© SupremeBots' })
        .setTimestamp()
    ]});
  }
};
