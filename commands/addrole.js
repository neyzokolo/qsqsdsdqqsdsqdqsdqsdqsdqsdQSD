import { EmbedBuilder } from 'discord.js';

export default {
  name: 'addrole',
  async execute(message, args) {
    const role = message.mentions.roles.first();

    if (!role) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+addrole @user @role` ou `+addrole all @role`')
    ]});

    // +addrole all @role → ajoute le rôle à tous les membres (sauf bots)
    if (args[0]?.toLowerCase() === 'all') {
      // Fetch tous les membres du serveur
      await message.guild.members.fetch();

      const confirmMsg = await message.channel.send({ embeds: [
        new EmbedBuilder().setColor(0xFF9900)
          .setTitle('⚠️ Confirmation requise')
          .setDescription(`Tu es sur le point d'ajouter le rôle ${role} à **tous les membres humains** du serveur.\n\n**Membres concernés :** ${message.guild.members.cache.filter(m => !m.user.bot).size}\n\nRéagis avec ✅ pour confirmer (10s).`)
      ]});

      await confirmMsg.react('✅');
      await confirmMsg.react('❌');

      const filter = (reaction, user) => {
        return ['✅', '❌'].includes(reaction.emoji.name) && user.id === message.author.id;
      };

      const collector = confirmMsg.createReactionCollector({ filter, max: 1, time: 10000 });

      const confirmed = await new Promise((resolve) => {
        collector.on('collect', (reaction) => {
          resolve(reaction.emoji.name === '✅');
        });
        collector.on('end', (collected) => {
          if (collected.size === 0) resolve(false);
        });
      });

      if (!confirmed) {
        return confirmMsg.edit({ embeds: [
          new EmbedBuilder().setColor(0x808080).setDescription('❌ Opération annulée.')
        ]});
      }

      await confirmMsg.edit({ embeds: [
        new EmbedBuilder().setColor(0xFF9900).setDescription('⏳ Ajout du rôle en cours...')
      ]});

      let success = 0;
      let failed = 0;

      for (const [, member] of message.guild.members.cache) {
        if (member.user.bot) continue;
        const result = await member.roles.add(role).then(() => true).catch(() => false);
        if (result) success++;
        else failed++;
      }

      return confirmMsg.edit({ embeds: [
        new EmbedBuilder().setColor(0x57F287)
          .setTitle('✅ Rôle ajouté à tous les membres')
          .addFields(
            { name: '✅ Réussis', value: `${success}`, inline: true },
            { name: '❌ Échoués', value: `${failed}`, inline: true },
            { name: '🎭 Rôle', value: `${role}`, inline: true }
          )
          .setFooter({ text: `Par ${message.author.tag}` })
          .setTimestamp()
      ]});
    }

    // +addrole @user @role → ajoute le rôle à un membre
    const member = message.mentions.members.first();
    if (!member) return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0xFF0000).setDescription('❌ Usage: `+addrole @user @role` ou `+addrole all @role`')
    ]});

    await member.roles.add(role);
    return message.channel.send({ embeds: [
      new EmbedBuilder().setColor(0x2B5CFF).setDescription(`✅ Rôle ${role} ajouté à ${member}.`)
        .setFooter({ text: `Par ${message.author.tag}` }).setTimestamp()
    ]});
  }
};


