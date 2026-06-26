import { PermissionFlagsBits, EmbedBuilder } from 'discord.js';
import { getGuildConfig, saveGuildConfig } from '../utils/store.js';
import fs from 'fs';

const GLOBAL_BACKUPS_FILE = './data/global-backups.json';

function ensureGlobalBackupsFile() {
  if (!fs.existsSync('./data')) fs.mkdirSync('./data');
  if (!fs.existsSync(GLOBAL_BACKUPS_FILE)) {
    fs.writeFileSync(GLOBAL_BACKUPS_FILE, JSON.stringify([], null, 2));
  }
}

function readGlobalBackups() {
  ensureGlobalBackupsFile();
  return JSON.parse(fs.readFileSync(GLOBAL_BACKUPS_FILE, 'utf8'));
}

function saveGlobalBackups(backups) {
  ensureGlobalBackupsFile();
  fs.writeFileSync(GLOBAL_BACKUPS_FILE, JSON.stringify(backups, null, 2));
}

function generateId() {
  return Math.random().toString(36).substring(2, 10).toUpperCase();
}

export default {
  name: 'backup',
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Permission administrateur requise.')
      ]});
    }

    const cfg = getGuildConfig(message.guild.id);
    if (!cfg.backups) cfg.backups = [];

    const sub = args[0]?.toLowerCase();
    const guild = message.guild;

    // +backup list
    if (!sub || sub === 'list') {
      const globalBackups = readGlobalBackups();
      const allBackups = [
        ...cfg.backups.map(b => ({ ...b, scope: 'local' })),
        ...globalBackups.map(b => ({ ...b, scope: 'global' }))
      ];

      if (!allBackups.length) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF9900).setDescription('⚠️ Aucune backup disponible.')
        ]});
      }

      const lines = allBackups.map(b => {
        const scope = b.scope === 'global' ? '🌍' : '📁';
        return `${scope} \`${b.id}\` — **${b.name}** | Types: \`${b.types.join(', ')}\` | <t:${Math.floor(b.createdAt / 1000)}:R>`;
      }).join('\n');

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('💾 Backups disponibles')
          .setDescription(lines + '\n\n🌍 = Globale (utilisable partout)\n📁 = Locale (ce serveur uniquement)')
          .setTimestamp()
      ]});
    }

    // +backup create <all/role/emoji/salon/ban> [--global]
    if (sub === 'create') {
      const isGlobal = args.includes('--global');
      const typeArg = args.find(a => a !== '--global' && a !== 'create')?.toLowerCase() || 'all';
      const validTypes = ['all', 'role', 'emoji', 'salon', 'ban'];
      if (!validTypes.includes(typeArg)) {
        return message.channel.send({ embeds: [
          new EmbedBuilder().setColor(0xFF0000)
            .setDescription('❌ Type invalide. Utilise : `all`, `role`, `emoji`, `salon` ou `ban`\n\nAjoute `--global` pour créer une backup utilisable sur tous les serveurs.')
        ]});
      }

      const types = typeArg === 'all' ? ['role', 'emoji', 'salon', 'ban'] : [typeArg];
      const data = {};

      await message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF9900).setDescription(`⏳ Création de la backup ${isGlobal ? '🌍 globale' : '📁 locale'} en cours...`)
      ]});

      // Roles
      if (types.includes('role')) {
        await guild.roles.fetch();
        data.roles = guild.roles.cache
          .filter(r => !r.managed && r.id !== guild.id)
          .sort((a, b) => b.position - a.position)
          .map(r => ({
            name: r.name,
            color: r.hexColor,
            hoist: r.hoist,
            mentionable: r.mentionable,
            permissions: r.permissions.bitfield.toString(),
            position: r.position
          }));
      }

      // Emojis
      if (types.includes('emoji')) {
        await guild.emojis.fetch();
        data.emojis = guild.emojis.cache.map(e => ({
          name: e.name,
          url: e.imageURL(),
          animated: e.animated
        }));
      }

      // Salons
      if (types.includes('salon')) {
        await guild.channels.fetch();
        data.channels = guild.channels.cache
          .filter(c => c.parentId === null || c.parent)
          .map(c => ({
            name: c.name,
            type: c.type,
            parentId: c.parentId,
            position: c.position,
            topic: c.topic || null,
            nsfw: c.nsfw || false,
            rateLimitPerUser: c.rateLimitPerUser || 0
          }));
      }

      // Bans
      if (types.includes('ban')) {
        const bans = await guild.bans.fetch().catch(() => null);
        data.bans = bans ? bans.map(b => ({
          userId: b.user.id,
          reason: b.reason || null
        })) : [];
      }

      const backup = {
        id: generateId(),
        name: guild.name,
        types,
        createdAt: Date.now(),
        createdBy: message.author.id,
        data,
        global: isGlobal
      };

      if (isGlobal) {
        const globalBackups = readGlobalBackups();
        globalBackups.push(backup);
        saveGlobalBackups(globalBackups);
      } else {
        cfg.backups.push(backup);
        saveGuildConfig(guild.id, cfg);
      }

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle(`✅ Backup ${isGlobal ? '🌍 globale' : '📁 locale'} créée`)
          .setDescription(isGlobal ? 'Cette backup peut être utilisée sur n\'importe quel serveur avec ce bot.' : 'Cette backup est uniquement disponible sur ce serveur.')
          .addFields(
            { name: 'ID', value: `\`${backup.id}\``, inline: true },
            { name: 'Types', value: types.join(', '), inline: true },
            { name: 'Rôles', value: `${data.roles?.length ?? 0}`, inline: true },
            { name: 'Emojis', value: `${data.emojis?.length ?? 0}`, inline: true },
            { name: 'Salons', value: `${data.channels?.length ?? 0}`, inline: true },
            { name: 'Bans', value: `${data.bans?.length ?? 0}`, inline: true }
          )
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +backup info <ID>
    if (sub === 'info') {
      const id = args[1]?.toUpperCase();
      let backup = cfg.backups.find(b => b.id === id);
      let isGlobal = false;
      
      if (!backup) {
        const globalBackups = readGlobalBackups();
        backup = globalBackups.find(b => b.id === id);
        isGlobal = true;
      }
      
      if (!backup) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription(`❌ Backup \`${id}\` introuvable.`)
      ]});

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle(`💾 Backup \`${backup.id}\` ${isGlobal ? '🌍' : '📁'}`)
          .addFields(
            { name: 'Portée', value: isGlobal ? '🌍 Globale (tous les serveurs)' : '📁 Locale (ce serveur uniquement)', inline: false },
            { name: 'Serveur d\'origine', value: backup.name, inline: true },
            { name: 'Créé par', value: `<@${backup.createdBy}>`, inline: true },
            { name: 'Date', value: `<t:${Math.floor(backup.createdAt / 1000)}:F>`, inline: false },
            { name: 'Types', value: backup.types.join(', '), inline: true },
            { name: 'Rôles', value: `${backup.data.roles?.length ?? 0}`, inline: true },
            { name: 'Emojis', value: `${backup.data.emojis?.length ?? 0}`, inline: true },
            { name: 'Salons', value: `${backup.data.channels?.length ?? 0}`, inline: true },
            { name: 'Bans', value: `${backup.data.bans?.length ?? 0}`, inline: true }
          ).setTimestamp()
      ]});
    }

    // +backup delete <ID>
    if (sub === 'delete') {
      const id = args[1]?.toUpperCase();
      let idx = cfg.backups.findIndex(b => b.id === id);
      let isGlobal = false;
      
      if (idx === -1) {
        const globalBackups = readGlobalBackups();
        idx = globalBackups.findIndex(b => b.id === id);
        if (idx !== -1) {
          globalBackups.splice(idx, 1);
          saveGlobalBackups(globalBackups);
          isGlobal = true;
        }
      } else {
        cfg.backups.splice(idx, 1);
        saveGuildConfig(guild.id, cfg);
      }
      
      if (idx === -1) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription(`❌ Backup \`${id}\` introuvable.`)
      ]});
      
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF).setDescription(`✅ Backup ${isGlobal ? '🌍 globale' : '📁 locale'} \`${id}\` supprimée.`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +backup load <ID>
    if (sub === 'load') {
      const id = args[1]?.toUpperCase();
      let backup = cfg.backups.find(b => b.id === id);
      let isGlobal = false;
      
      if (!backup) {
        const globalBackups = readGlobalBackups();
        backup = globalBackups.find(b => b.id === id);
        isGlobal = true;
      }
      
      if (!backup) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription(`❌ Backup \`${id}\` introuvable.`)
      ]});

      // Confirmation
      const confirm = await message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF9900)
          .setTitle('⚠️ Confirmation requise')
          .setDescription(
            `Tu es sur le point de charger la backup ${isGlobal ? '🌍 globale' : '📁 locale'} \`${id}\`.\n` +
            `**Serveur d'origine:** ${backup.name}\n\n` +
            `**Cela va :**\n` +
            `${backup.data.channels?.length ? '• Supprimer tous les salons existants et les recréer\n' : ''}` +
            `${backup.data.roles?.length ? '• Recréer les rôles manquants\n' : ''}` +
            `${backup.data.emojis?.length ? '• Recréer les emojis manquants\n' : ''}` +
            `${backup.data.bans?.length ? '• Réappliquer les bans\n' : ''}` +
            `\nRéponds \`confirmer\` dans les 30 secondes pour continuer.`
          )
      ]});

      const filter = m => m.author.id === message.author.id && m.content.toLowerCase() === 'confirmer';
      const collected = await message.channel.awaitMessages({ filter, max: 1, time: 30000 }).catch(() => null);

      if (!collected?.size) {
        return confirm.edit({ embeds: [
          new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Chargement annulé (délai dépassé).')
        ]});
      }

      const loading = await message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF9900).setDescription('⏳ Chargement de la backup en cours...')
      ]});

      let restored = { roles: 0, emojis: 0, channels: 0, bans: 0 };

      // Restaure les rôles
      if (backup.data.roles?.length) {
        for (const r of backup.data.roles) {
          const exists = guild.roles.cache.find(gr => gr.name === r.name);
          if (!exists) {
            await guild.roles.create({
              name: r.name,
              color: r.color,
              hoist: r.hoist,
              mentionable: r.mentionable,
              permissions: BigInt(r.permissions)
            }).catch(() => {});
            restored.roles++;
          }
        }
      }

      // Restaure les emojis
      if (backup.data.emojis?.length) {
        for (const e of backup.data.emojis) {
          const exists = guild.emojis.cache.find(ge => ge.name === e.name);
          if (!exists) {
            await guild.emojis.create({ attachment: e.url, name: e.name }).catch(() => {});
            restored.emojis++;
          }
        }
      }

      // Restaure les salons — supprime tout puis recrée
      if (backup.data.channels?.length) {
        // Supprime tous les salons existants sauf celui où on est
        const currentChannelId = message.channel.id;
        await guild.channels.fetch();
        for (const [, ch] of guild.channels.cache) {
          if (ch.id !== currentChannelId) {
            await ch.delete('Restauration backup').catch(() => {});
          }
        }

        // Recrée les catégories d'abord
        const categories = backup.data.channels.filter(c => c.type === 4);
        const categoryMap = {};
        for (const cat of categories.sort((a, b) => a.position - b.position)) {
          const created = await guild.channels.create({
            name: cat.name,
            type: 4,
            position: cat.position
          }).catch(() => null);
          if (created) categoryMap[cat.name] = created.id;
          restored.channels++;
        }

        // Recrée les salons texte/vocal
        const others = backup.data.channels.filter(c => c.type !== 4);
        for (const ch of others.sort((a, b) => a.position - b.position)) {
          const parentName = backup.data.channels.find(c => c.type === 4 && c.position < ch.position)?.name;
          await guild.channels.create({
            name: ch.name,
            type: ch.type,
            parent: parentName ? categoryMap[parentName] : null,
            topic: ch.topic || undefined,
            nsfw: ch.nsfw || false,
            rateLimitPerUser: ch.rateLimitPerUser || 0,
            position: ch.position
          }).catch(() => {});
          restored.channels++;
        }
      }

      // Restaure les bans
      if (backup.data.bans?.length) {
        for (const b of backup.data.bans) {
          await guild.members.ban(b.userId, { reason: b.reason || 'Backup restaurée' }).catch(() => {});
          restored.bans++;
        }
      }

      return loading.edit({ embeds: [
        new EmbedBuilder().setColor(0x2B5CFF)
          .setTitle('✅ Backup chargée')
          .addFields(
            { name: 'Rôles restaurés', value: `${restored.roles}`, inline: true },
            { name: 'Emojis restaurés', value: `${restored.emojis}`, inline: true },
            { name: 'Salons restaurés', value: `${restored.channels}`, inline: true },
            { name: 'Bans restaurés', value: `${restored.bans}`, inline: true }
          )
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription('❌ Usage :\n`+backup create <all/role/emoji/salon/ban>`\n`+backup list`\n`+backup info <ID>`\n`+backup delete <ID>`\n`+backup load <ID>`')
    ]});
  }
};
