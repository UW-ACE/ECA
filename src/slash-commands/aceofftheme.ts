import { EcaInteraction, EcaSlashCommand } from '../types';
import { SlashCommandBuilder } from '@discordjs/builders';
import { addTheme } from '../db/aceOff/queue';
import { buildThemePost } from '../helpers/aceOff';
import 'dotenv/config';

export default {
  level: 'public',
  data: new SlashCommandBuilder()
    .setName('aceofftheme')
    .setDescription('Suggest a future ace-off theme!')
    .addStringOption((option) =>
      option.setName('theme').setDescription('Enter the theme (e.g. Hype)!').setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName('emojis')
        .setDescription('Include some emojis in the theme post (e.g. 🔥)!')
        .setRequired(true)
    )
    .addBooleanOption((option) =>
      option
        .setName('credit')
        .setDescription(
          "Do you want to be credited (e.g. This week's theme is Hype suggested by @Lavan)?"
        )
        .setRequired(true)
    ),
  execute: async (interaction: EcaInteraction) => {
    const theme = interaction.options.getString('theme', true);
    const emojis = interaction.options.getString('emojis', true);
    const wantsCredit = interaction.options.getBoolean('credit', true);
    console.log(theme, emojis, wantsCredit);
    const post = buildThemePost(theme, emojis, wantsCredit ? interaction.user : null);
    const added = await addTheme(post);

    interaction.reply({
      content: added
        ? `Got it! Your ace-off theme suggestion will look like this:\n${post}`
        : 'Something went wrong saving your theme suggestion -- please try again.',
      ephemeral: true,
    });
  },
} as EcaSlashCommand;
