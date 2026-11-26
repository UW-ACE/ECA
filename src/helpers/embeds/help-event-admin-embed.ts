import { MessageEmbed } from 'discord.js';

export function makeHelpEventAdminEmbed() {
  const embed = new MessageEmbed();

  embed.setColor('#42b3f5');
  embed.setTitle('⏰ Event Admin ⏰ Help');
  embed.setDescription(
    'Admin only. See and manage the things ECA does on a schedule, like birthday messages at midnight and the weekly ace-off theme.'
  );
  embed.addField('Command', '`/event-admin`');
  embed.addField('Subcommands', 'list, add-test, remove');
  embed.addField(
    '/event-admin list',
    'Shows the next 10 scheduled events and when they will run. Times show up in your own time zone.'
  );
  embed.addField(
    '/event-admin add-test',
    'Schedules a test message in the channel you run it in. `minutes` is how long from now it goes out. Set `repeat` to send it more than once, `minutes` apart. Each event needs its own `name`.'
  );
  embed.addField(
    '/event-admin remove',
    'Cancels the event with that `name`. This works on built-in events too, until ECA restarts.'
  );
  embed.addField(
    'Heads up',
    'Test events are forgotten when ECA restarts. Built-in events (birthday, ace-off theme) come back on their own.'
  );
  embed.setFooter({
    text: 'For help with other commands, type /help or contact Plasmatic#0001',
  });
  return embed;
}
