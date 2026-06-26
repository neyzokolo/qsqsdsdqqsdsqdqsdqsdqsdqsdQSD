import { PermissionFlagsBits, EmbedBuilder } from 'discord.js';

export default {
  name: 'clear',
  async execute(message, args) {
    try {
      // 🔒 Permission
      if (!message.member.permissions.has(PermissionFlagsBits.ManageMessages)) {
        return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('❌ Tu n’as pas la permission.')] });
      }

      const amount = parseInt(args[0]);

      if (!amount || amount < 1 || amount > 1000) {
        return message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('❌ Usage: `+clear <1-1000>`')] });
      }

      let deleted = 0;
      let beforeId = message.id;

      while (deleted < amount) {
        const remaining = amount - deleted;
        const fetched = await message.channel.messages.fetch({
          limit: Math.min(remaining, 100),
          before: beforeId
        });

        if (!fetched.size) break;

        const deletable = fetched.filter(msg => msg.id !== message.id);
        if (!deletable.size) break;

        const deletedBatch = await message.channel.bulkDelete(deletable, true);
        deleted += deletedBatch.size;

        beforeId = fetched.last()?.id;
        if (!beforeId || fetched.size < Math.min(remaining, 100)) break;
      }

      await message.delete().catch(() => {});

      const embed = new EmbedBuilder()
        .setColor('#2b5cff')
        .setTitle('🧹 • Messages supprimés')
        .setDescription(`✅ ${deleted} messages supprimés.`)
        .setTimestamp();

      const msg = await message.channel.send({ embeds: [embed] });

      setTimeout(() => msg.delete().catch(() => {}), 3000);

    } catch (err) {
      console.error(err);
      message.channel.send({ embeds: [new EmbedBuilder().setColor(0x2B5CFF).setDescription('❌ Erreur lors de la suppression.')] });
    }
  }
};

