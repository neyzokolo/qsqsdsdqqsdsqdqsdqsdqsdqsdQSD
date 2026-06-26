import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';

export default {
  name: 'antipingowner',
  async execute(message, args) {
    const cfg = getGuildConfig(message.guild.id);

    // Vérification : seuls les buyers/admins peuvent configurer
    const isBuyer = global.buyers?.includes(message.author.id);
    const isAdmin = message.member.permissions.has(PermissionFlagsBits.Administrator);

    if (!isBuyer && !isAdmin) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Seuls les buyers peuvent configurer l\'anti-ping owner.')
      ]});
    }

    const sub = args[0]?.toLowerCase();

    // +antipingowner on → Active la protection
    if (sub === 'on') {
      if (!cfg.antipingowner) cfg.antipingowner = {};
      cfg.antipingowner.enabled = true;
      saveGuildConfig(message.guild.id, cfg);

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('✅ Anti-Ping Owner activé')
          .setDescription('Les mentions du fondateur seront automatiquement supprimées.')
          .addFields({ name: '⚙️ Configuration', value: `Utilise \`+antipingowner set @user\` pour définir qui protéger.`, inline: false })
          .setFooter({ text: '© SupremeBots' })
          .setTimestamp()
      ]});
    }

    // +antipingowner off → Désactive la protection
    if (sub === 'off') {
      if (!cfg.antipingowner) cfg.antipingowner = {};
      cfg.antipingowner.enabled = false;
      saveGuildConfig(message.guild.id, cfg);

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF9900)
          .setTitle('⚠️ Anti-Ping Owner désactivé')
          .setDescription('Les mentions du fondateur ne seront plus protégées.')
          .setFooter({ text: '© SupremeBots' })
          .setTimestamp()
      ]});
    }

    // +antipingowner set @user → Définit l'utilisateur à protéger
    if (sub === 'set') {
      const user = message.mentions.users.first();
      
      if (!user) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+antipingowner set @user`')
        ]});
      }

      if (!cfg.antipingowner) cfg.antipingowner = {};
      cfg.antipingowner.userId = user.id;
      saveGuildConfig(message.guild.id, cfg);

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('✅ Utilisateur protégé configuré')
          .setDescription(`${user} est maintenant protégé contre les mentions.`)
          .addFields({ name: '⚙️ Activation', value: `Utilise \`+antipingowner on\` pour activer la protection.`, inline: false })
          .setFooter({ text: '© SupremeBots' })
          .setTimestamp()
      ]});
    }

    // +antipingowner message <texte> → Personnalise le message d'avertissement
    if (sub === 'message') {
      const customMessage = args.slice(1).join(' ').trim();
      
      if (!customMessage) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+antipingowner message <texte>`\n\nExemple: `+antipingowner message Tu oses ping le fondateur ? Tu veux une baffe ?`')
        ]});
      }

      if (!cfg.antipingowner) cfg.antipingowner = {};
      cfg.antipingowner.customMessage = customMessage;
      saveGuildConfig(message.guild.id, cfg);

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('✅ Message personnalisé configuré')
          .setDescription(`**Nouveau message:**\n${customMessage}`)
          .setFooter({ text: '© SupremeBots' })
          .setTimestamp()
      ]});
    }

    // +antipingowner → Affiche la configuration
    const status = cfg.antipingowner?.enabled ? '🟢 Activé' : '🔴 Désactivé';
    const protectedUser = cfg.antipingowner?.userId ? `<@${cfg.antipingowner.userId}>` : 'Aucun';
    const customMsg = cfg.antipingowner?.customMessage || 'Tu oses ping le fondateur ? Tu veux une baffe ? 👊';

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF)
        .setTitle('⚙️ Anti-Ping Owner')
        .setDescription('Protection automatique contre les mentions du fondateur.')
        .addFields(
          { name: '📊 Statut', value: status, inline: true },
          { name: '👤 Utilisateur protégé', value: protectedUser, inline: true },
          { name: '💬 Message d\'avertissement', value: customMsg, inline: false },
          { name: '📝 Commandes', value: '`+antipingowner on` - Activer\n`+antipingowner off` - Désactiver\n`+antipingowner set @user` - Définir l\'utilisateur\n`+antipingowner message <texte>` - Personnaliser le message', inline: false }
        )
        .setFooter({ text: '© SupremeBots' })
        .setTimestamp()
    ]});
  }
};
