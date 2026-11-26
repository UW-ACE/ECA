import { EcaInteraction, EcaSlashCommand } from '../types';
import { MONTHS } from '../helpers/monthConstants';
import { SlashCommandBuilder } from '@discordjs/builders';
import { getBirthdayByID } from '../db/birthdays/get';
import { addBirthday } from '../db/birthdays/add';
import { updateBirthdayByID } from '../db/birthdays/update';
import { deleteBirthdayByID } from '../db/birthdays/delete';

export default {
  level: 'public',
  data: new SlashCommandBuilder()
    .setName('birthday')
    .setDescription("Enter your birthday and we'll wish you!")
    .addSubcommand((sub) =>
      sub
        .setName('set')
        .setDescription('Set your birthday')
        .addStringOption((option) =>
          option
            .setName('month')
            .setDescription('Plese pick the month!')
            .addChoices(
              { name: MONTHS[1][0], value: '1' },
              { name: MONTHS[2][0], value: '2' },
              { name: MONTHS[3][0], value: '3' },
              { name: MONTHS[4][0], value: '4' },
              { name: MONTHS[5][0], value: '5' },
              { name: MONTHS[6][0], value: '6' },
              { name: MONTHS[7][0], value: '7' },
              { name: MONTHS[8][0], value: '8' },
              { name: MONTHS[9][0], value: '9' },
              { name: MONTHS[10][0], value: '10' },
              { name: MONTHS[11][0], value: '11' },
              { name: MONTHS[12][0], value: '12' }
            )
            .setRequired(true)
        )
        .addIntegerOption((option) =>
          option.setName('day').setDescription('Plese pick the day!').setRequired(true)
        )
    )
    .addSubcommand((sub) => sub.setName('get').setDescription('See the birthday you set'))
    .addSubcommand((sub) =>
      sub.setName('clear').setDescription("Remove your birthday so ECA won't wish you")
    ),
  execute: async (interaction: EcaInteraction) => {
    const subcommand = interaction.options.getSubcommand();
    // Every subcommand only ever acts on the member who ran it.
    const userid = interaction.member.user.id;

    switch (subcommand) {
      case 'set': {
        const month = parseInt(interaction.options.getString('month', true));
        const day = interaction.options.getInteger('day', true);

        if (day <= parseInt(MONTHS[month][1]) && day > 0) {
          console.log(`Set birthday for ${userid} to ${MONTHS[month][0]} ${day}`);
          const userBirthday = await getBirthdayByID(userid);
          if (!userBirthday) {
            await addBirthday(userid, month, day);
          } else {
            await updateBirthdayByID(userid, month, day);
          }

          await interaction.reply({
            content: `Got it! Your birthday is ${MONTHS[month][0]} ${day}!`,
            ephemeral: true,
          });
        } else {
          await interaction.reply({
            content: `Sorry! The day ${MONTHS[month][0]} ${day} does not exist! Please try again!`,
            ephemeral: true,
          });
        }
        break;
      }

      case 'get': {
        const birthday = await getBirthdayByID(userid);
        await interaction.reply({
          content: birthday
            ? `Your birthday is ${MONTHS[birthday.month][0]} ${birthday.day}!`
            : "You haven't set a birthday yet. Use `/birthday set` to add one!",
          ephemeral: true,
        });
        break;
      }

      case 'clear': {
        const deleted = await deleteBirthdayByID(userid);
        console.log(`Cleared birthday for ${userid}: ${deleted}`);
        await interaction.reply({
          content: deleted
            ? "Done! Your birthday is cleared, so ECA won't wish you anymore."
            : "You don't have a birthday set, so there's nothing to clear.",
          ephemeral: true,
        });
        break;
      }
    }
  },
} as EcaSlashCommand;
