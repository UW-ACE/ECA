import { EcaInteraction, EcaSlashCommand } from '../types';
import { SlashCommandBuilder } from '@discordjs/builders';
import { makeHelpFeedbackEmbed } from '../helpers/embeds/help-feedback-embed';
import { makeHelpBirthdayEmbed } from '../helpers/embeds/help-birthday-embed';
import { makeHelpAppreciateEmbed } from '../helpers/embeds/help-appreciate-embed';
import { makeHelpAceOffThemeEmbed } from '../helpers/embeds/help-aceofftheme-embed';
import { makeHelpEmbed } from '../helpers/embeds/help-embed';
import 'dotenv/config';

export default {
  level: 'public',
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription("find out ECA's commands!")
    .addStringOption((option) =>
      option
        .setName('command')
        .setDescription('Pick a command to find out more')
        .addChoices(
          { name: 'feedback', value: 'feedback' },
          { name: 'birthday', value: 'birthday' },
          { name: 'appreciate', value: 'appreciate' },
          { name: 'aceofftheme', value: 'aceofftheme' }
        )
    ),
  execute: async (interaction: EcaInteraction) => {
    const command = interaction.options.getString('command');

    let embed;

    switch (command) {
      case 'feedback':
        process.env.GUILD_ID != process.env.PROD_ID && console.log('feedback help');
        embed = makeHelpFeedbackEmbed();
        break;
      case 'birthday':
        process.env.GUILD_ID != process.env.PROD_ID && console.log('birthday help');
        embed = makeHelpBirthdayEmbed();
        break;
      case 'appreciate':
        process.env.GUILD_ID != process.env.PROD_ID && console.log('appreciate help');
        embed = makeHelpAppreciateEmbed();
        break;
      case 'aceofftheme':
        process.env.GUILD_ID != process.env.PROD_ID && console.log('aceofftheme help');
        embed = makeHelpAceOffThemeEmbed();
        break;
      default:
        embed = makeHelpEmbed();
    }

    // Replies ephemerally so the help only shows to whoever ran the command.
    await interaction.reply({
      embeds: [embed],
      ephemeral: true,
    });
  },
} as EcaSlashCommand;
