import { MessageEmbed } from 'discord.js';
import { CHANNEL_GENERAL } from '../channelConstants';

export function makeHelpBirthdayEmbed() {
  const embed = new MessageEmbed();

  embed.setColor('#42b3f5');
  embed.setTitle('🎂 Birthday 🎂 Help');
  embed.setDescription('Let ECA and ACE wish you on your birthday!');
  embed.addField('Command', '`/birthday`');
  embed.addField('Subcommands', 'set, get, clear');
  embed.addField('/birthday set', 'Pick your birth `month` and enter the `day`.');
  embed.addField('/birthday get', 'See the birthday you set. Only you see the reply.');
  embed.addField('/birthday clear', "Remove your birthday so ECA won't wish you.");
  embed.addField(
    'Result',
    `ECA will wish you at midnight EST on your birthday in the <#${CHANNEL_GENERAL}> chat!`
  );
  embed.setFooter({
    text: 'For help with other commands, type /help or contact Plasmatic#0001',
  });
  return embed;
}
