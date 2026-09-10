import { MessageEmbed } from 'discord.js';

export function makeHelpEmbed() {
  const embed = new MessageEmbed();

  embed.setColor('#42b3f5');
  embed.setTitle('🤔 Help 🤔');
  embed.setDescription("Find out more about ECA's commands!");
  embed.addField('/help', "·See an overview of ECA's current commands.");
  embed.addField(
    '/feedback',
    '·Give anonymous feedback to ACE and/or the ACE executive team.\n·Read the release notes here: https://bit.ly/eca_feeedback'
  );
  embed.addField(
    '/birthday',
    '·Enter your birthday and let me wish you on your birthday!\n·Read the release notes here: https://bit.ly/eca_birthday'
  );
  embed.addField(
    '/appreciate',
    '·Send fancy appreciative messages to other ACE members!\n·Read the release notes here: https://bit.ly/eca_appreciate'
  );
  embed.addField(
    '/aceofftheme',
    '·Suggest future ace-off themes to ECA!\n·Read the release notes here: https://bit.ly/eca_aceofftheme'
  );
  embed.addField(
    'Want more detail on a command?',
    'Type `/help`, then pick that command from the `command` option.'
  );
  embed.setFooter({
    text: 'For more help, contact Plasmatic#0001',
  });
  return embed;
}
