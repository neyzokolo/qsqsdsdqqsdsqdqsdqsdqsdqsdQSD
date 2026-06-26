import { EmbedBuilder, ActivityType } from 'discord.js';

const ADMIN_IDS = ['1400111418358894646', '1493687984862789642', '1332072417878737062'];

export default {
  name: 'set',
  async execute(message, args, client) {
    // Vérifie si l'utilisateur est buyer ou admin hardcodé
    const isBuyer = global.buyers?.includes(message.author.id);
    const isHardcodedAdmin = ADMIN_IDS.includes(message.author.id);

    if (!isBuyer && !isHardcodedAdmin) {
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('⛔ Permission refusée.')
      ]});
    }

    const sub = (args[0] || '').toLowerCase();

    if (!sub) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription('❌ Usage:\n`+set pic <url/pièce jointe>` — changer l\'avatar\n`+set banner <url>` — changer la bannière\n`+set name <nom>` — changer le nom\n`+set twitch <url>` — définir l\'URL Twitch')
    ]});

    // +set pic
    if (sub === 'pic') {
      const url = args[1] || message.attachments.first()?.url;
      if (!url) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Fournis une URL ou attache une image.\n**Usage:** `+set pic <url>`')
      ]});

      await client.user.setAvatar(url).catch(() => null);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription('✅ Avatar du bot mis à jour.')
          .setThumbnail(client.user.displayAvatarURL())
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +set banner
    if (sub === 'banner') {
      const url = args[1] || message.attachments.first()?.url;
      if (!url) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Fournis une URL ou attache une image.\n**Usage:** `+set banner <url>`')
      ]});

      await client.user.setBanner(url).catch(() => null);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription('✅ Bannière du bot mise à jour.')
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +set name
    if (sub === 'name') {
      const name = args.slice(1).join(' ');
      if (!name) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Précise un nom.\n**Usage:** `+set name <nom>`')
      ]});

      const old = client.user.username;
      await client.user.setUsername(name).catch(() => null);
      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setDescription(`✅ Nom du bot changé : **${old}** → **${name}**`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    // +set twitch
    if (sub === 'twitch') {
      const url = args[1];
      if (!url) return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Précise une URL Twitch.\n**Usage:** `+set twitch <url>`')
      ]});

      const twitchName = url.replace('https://twitch.tv/', '').replace('https://www.twitch.tv/', '');
      client.user.setActivity(twitchName, { type: ActivityType.Streaming, url: url.startsWith('http') ? url : `https://twitch.tv/${url}` });

      return message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0x9146FF)
          .setDescription(`✅ URL Twitch définie sur : **${url}**`)
          .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
      ]});
    }

    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000)
        .setDescription('❌ Option invalide.\n**Usage:** `+set <pic/banner/name/twitch>`')
    ]});
  }
};
