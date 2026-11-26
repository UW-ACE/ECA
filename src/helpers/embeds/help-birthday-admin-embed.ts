import { MessageEmbed } from 'discord.js';

export function makeHelpBirthdayAdminEmbed() {
  const embed = new MessageEmbed();

  embed.setColor('#42b3f5');
  embed.setTitle('🎂 Birthday Admin 🎂 Help');
  embed.setDescription("Admin only. Look up members' birthdays.");
  embed.addField('Command', '`/birthday-admin`');
  embed.addField('Subcommands', 'get');
  embed.addField(
    '/birthday-admin get',
    'Shows the birthday that `user` set with `/birthday`. Only you see the reply.'
  );
  embed.setFooter({
    text: 'For help with other commands, type /help or contact Plasmatic#0001',
  });
  return embed;
}
