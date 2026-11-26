import { EcaInteraction, EcaSlashCommand } from '../types';
import { SlashCommandBuilder } from '@discordjs/builders';
import { makeHelpAdminEmbed } from '../helpers/embeds/help-admin-embed';
import { makeHelpBirthdayAdminEmbed } from '../helpers/embeds/help-birthday-admin-embed';
import { makeHelpEcaMessageEmbed } from '../helpers/embeds/help-eca-message-embed';
import { makeHelpEventAdminEmbed } from '../helpers/embeds/help-event-admin-embed';
import 'dotenv/config';

export default {
  level: 'mod',
  data: new SlashCommandBuilder()
    .setName('help-admin')
    .setDescription("Find out ECA's admin-only commands")
    .addStringOption((option) =>
      option
        .setName('command')
        .setDescription('Pick a command to find out more')
        .addChoices(
          { name: 'birthday-admin', value: 'birthday-admin' },
          { name: 'eca-message', value: 'eca-message' },
          { name: 'event-admin', value: 'event-admin' }
        )
    ),
  execute: async (interaction: EcaInteraction) => {
    const command = interaction.options.getString('command');

    let embed;
    switch (command) {
      case 'birthday-admin':
        process.env.GUILD_ID != process.env.PROD_ID && console.log('birthday-admin help');
        embed = makeHelpBirthdayAdminEmbed();
        break;
      case 'eca-message':
        process.env.GUILD_ID != process.env.PROD_ID && console.log('eca-message help');
        embed = makeHelpEcaMessageEmbed();
        break;
      case 'event-admin':
        process.env.GUILD_ID != process.env.PROD_ID && console.log('event-admin help');
        embed = makeHelpEventAdminEmbed();
        break;
      default:
        process.env.GUILD_ID != process.env.PROD_ID && console.log('help-admin');
        embed = makeHelpAdminEmbed();
    }

    // Replies ephemerally so only the admin who ran it sees the help.
    await interaction.reply({
      embeds: [embed],
      ephemeral: true,
    });
  },
} as EcaSlashCommand;
