import { MessageEmbed } from 'discord.js';

export function makeHelpAdminEmbed() {
  const embed = new MessageEmbed();

  embed.setColor('#42b3f5');
  embed.setTitle('🛠️ Admin Help 🛠️');
  embed.setDescription("Find out more about ECA's admin-only commands!");
  embed.addField('/birthday-admin', "·Look up a member's birthday.");
  embed.addField(
    '/eca-message',
    '·Make ECA post a new message, or edit a message ECA already sent.'
  );
  embed.addField('/event-admin', '·See, add test, or cancel scheduled events.');
  embed.addField(
    'Want more detail on a command?',
    'Type `/help-admin`, then pick that command from the `command` option.'
  );
  embed.setFooter({
    text: 'For ECA’s public commands, type /help, or contact Plasmatic#0001',
  });
  return embed;
}
