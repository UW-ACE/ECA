import { EcaInteraction, EcaSlashCommand } from '../types';
import { SlashCommandBuilder } from '@discordjs/builders';
import { getQueue, addTheme, removeThemeAt } from '../db/aceOff/queue';
import { getCurrentTheme } from '../db/aceOff/current';
import {
  renderQueue,
  findFirstAudioSubmissionSince,
  cycleAceOffTheme,
  buildThemePost,
  formatElapsedSince,
} from '../helpers/aceOff';
import 'dotenv/config';

export default {
  level: 'mod',
  data: new SlashCommandBuilder()
    .setName('aceofftheme-admin')
    .setDescription('Manage the ace-off theme queue')
    .addSubcommand((sub) =>
      sub
        .setName('add')
        .setDescription('Add a theme to the back of the queue')
        .addStringOption((option) =>
          option.setName('theme').setDescription('Enter the theme (e.g. Hype)!').setRequired(true)
        )
        .addStringOption((option) =>
          option
            .setName('emojis')
            .setDescription('Include some emojis in the theme post (e.g. 🔥)!')
            .setRequired(true)
        )
        .addUserOption((option) =>
          option
            .setName('credit')
            .setDescription(
              "Credit a member as the suggester (e.g. This week's theme is Hype suggested by @Lavan)"
            )
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName('remove')
        .setDescription('Remove a theme from the queue')
        .addIntegerOption((option) =>
          option
            .setName('index')
            .setDescription('1-based index, as shown by /aceofftheme-admin list')
            .setRequired(true)
        )
    )
    .addSubcommand((sub) => sub.setName('list').setDescription('List the current theme and queue'))
    .addSubcommand((sub) =>
      sub
        .setName('cycle')
        .setDescription('Cycle to the next theme now, unless nobody has submitted yet')
    )
    .addSubcommand((sub) =>
      sub
        .setName('cycleforce')
        .setDescription('Cycle to the next theme now, regardless of submissions')
    ),
  execute: async (interaction: EcaInteraction) => {
    const client = interaction.client;
    const subcommand = interaction.options.getSubcommand();

    switch (subcommand) {
      case 'add': {
        const theme = interaction.options.getString('theme', true);
        const emojis = interaction.options.getString('emojis', true);
        const creditedUser = interaction.options.getUser('credit');
        const post = buildThemePost(theme, emojis, creditedUser);
        const added = await addTheme(post);
        interaction.reply({
          content: added
            ? `Added to the queue:\n${post}`
            : 'Failed to add that theme to the queue.',
          ephemeral: true,
        });
        break;
      }

      case 'remove': {
        const index = interaction.options.getInteger('index', true);
        const removed = await removeThemeAt(index);
        interaction.reply({
          content: removed !== null ? `Removed:\n${removed}` : `No theme at index ${index}.`,
          ephemeral: true,
        });
        break;
      }

      case 'list': {
        const current = await getCurrentTheme();
        let currentSection: string;
        if (current) {
          const upFor = formatElapsedSince(current.postedAt);
          let firstSubmission = null;
          try {
            firstSubmission = await findFirstAudioSubmissionSince(client, current.messageId);
          } catch (e) {
            console.error(e);
          }
          const submissionStatus = firstSubmission
            ? `has submissions, first submission at ${firstSubmission.url}`
            : 'no submissions yet';
          currentSection = `**Current theme** (up ${upFor}, ${submissionStatus}):\n${current.message}`;
        } else {
          currentSection = '**Current theme:** none posted yet.';
        }

        const queue = await getQueue();
        interaction.reply({
          content: `${currentSection}\n\n**Queue:**\n${renderQueue(queue)}`,
          ephemeral: true,
        });
        break;
      }

      case 'cycle': {
        const result = await cycleAceOffTheme(client, false);
        interaction.reply({ content: result, ephemeral: true });
        break;
      }

      case 'cycleforce': {
        const result = await cycleAceOffTheme(client, true);
        interaction.reply({ content: result, ephemeral: true });
        break;
      }
    }
  },
} as EcaSlashCommand;
