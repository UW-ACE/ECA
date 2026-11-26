import { EcaInteraction, EcaSlashCommand } from '../types';
import { SlashCommandBuilder } from '@discordjs/builders';
import { now } from '../helpers/time';
import { sendMessageToServer } from '../helpers/message';
import { CHANNEL_PRIVATEFEEDBACK, CHANNEL_FEEDBACKBOOGIE } from '../helpers/channelConstants';
import 'dotenv/config';

export default {
  level: 'public',
  data: new SlashCommandBuilder()
    .setName('feedback')
    .setDescription('Send us anonymous private or public feedback!')
    .addStringOption((option) =>
      option
        .setName('publicity')
        .setDescription('Pick public or private')
        .setRequired(true)
        .addChoices({ name: 'private', value: 'private' }, { name: 'public', value: 'public' })
    )
    .addStringOption((option) =>
      option.setName('message').setDescription('Write a feedback message').setRequired(true)
    ),
  execute: async (interaction: EcaInteraction) => {
    const client = interaction.client;
    const options = interaction.options;
    const publicity = options.get('publicity').value;
    const message = options.get('message').value;

    const date = now();
    const currDate = date.toFormat('yyyy-M-d');
    const currTime = date.toFormat('H:mm:ss');

    const channelId = publicity === 'private' ? CHANNEL_PRIVATEFEEDBACK : CHANNEL_FEEDBACKBOOGIE;
    sendMessageToServer(client, channelId, `${currDate} @ ${currTime}: ${message}`);
    interaction.reply({
      content: 'Sent! Thanks for the anonymous feedback!',
      ephemeral: true,
    });
  },
} as EcaSlashCommand;
