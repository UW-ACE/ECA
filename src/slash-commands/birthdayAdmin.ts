import { EcaInteraction, EcaSlashCommand } from '../types';
import { MONTHS } from '../helpers/monthConstants';
import { SlashCommandBuilder } from '@discordjs/builders';
import { getBirthdayByID } from '../db/birthdays/get';

export default {
  level: 'mod',
  data: new SlashCommandBuilder()
    .setName('birthday-admin')
    .setDescription("Look up members' birthdays")
    .addSubcommand((sub) =>
      sub
        .setName('get')
        .setDescription("Get a member's birthday")
        .addUserOption((option) =>
          option.setName('user').setDescription('The member to look up').setRequired(true)
        )
    ),
  execute: async (interaction: EcaInteraction) => {
    const subcommand = interaction.options.getSubcommand();

    switch (subcommand) {
      case 'get': {
        const user = interaction.options.getUser('user', true);
        console.log(`${interaction.user.id} looked up the birthday for ${user.id}`);

        const birthday = await getBirthdayByID(user.id);
        // Replies ephemerally: birthdays are private, so only the admin who asked sees it.
        await interaction.reply({
          content: birthday
            ? `<@${user.id}>'s birthday is ${MONTHS[birthday.month][0]} ${birthday.day}.`
            : `<@${user.id}> hasn't set a birthday.`,
          ephemeral: true,
          allowedMentions: { parse: [] },
        });
        break;
      }
    }
  },
} as EcaSlashCommand;
