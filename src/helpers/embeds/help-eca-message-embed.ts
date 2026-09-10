import { MessageEmbed } from 'discord.js';

export function makeHelpEcaMessageEmbed() {
  const embed = new MessageEmbed();

  embed.setColor('#42b3f5');
  embed.setTitle('✏️ ECA Message ✏️ Help');
  embed.setDescription(
    'Admin only. Make ECA say something new, or change something ECA already said.'
  );
  embed.addField('Command', '`/eca-message`');
  embed.addField('Subcommands', 'send, edit');
  embed.addField(
    '/eca-message send',
    'Makes ECA post a brand new message in whatever channel you run the command in. A little box pops up, you type your message in it, hit submit, and ECA posts it. Want it in another channel? Just run the command there instead.'
  );
  embed.addField(
    '/eca-message edit',
    'Changes a message ECA already sent. Point it at the message (right-click / long-press the message and pick Copy Message Link, then paste that as `message`), a box pops up already filled with the current text, you change whatever you want, hit submit, and ECA updates the message. It only works on messages ECA sent.'
  );
  embed.addField(
    'How long can the message be?',
    "Up to 2000 characters, same as any Discord message. The popup won't let you type more than that."
  );
  embed.addField(
    'Want to delete a message or copy its text?',
    "You don't need a command for that. Right-click / long-press the message in Discord and pick Delete Message or Copy Text."
  );
  embed.setFooter({
    text: 'For help with other commands, type /help or contact Plasmatic#0001',
  });
  return embed;
}
