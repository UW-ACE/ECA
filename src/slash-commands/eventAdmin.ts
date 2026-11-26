import { SlashCommandBuilder } from '@discordjs/builders';
import { TextChannel } from 'discord.js';
import { DateTime } from 'luxon';
import { EcaInteraction, EcaSlashCommand } from '../types';
import { now } from '../helpers/time';
import { addEvent, listEvents, removeEvent } from '../scheduler/scheduler';

const LIST_LIMIT = 10;

/** Discord timestamp markup: renders in each viewer's own time zone. */
function discordTime(t: DateTime): string {
  const unix = Math.floor(t.toSeconds());
  return `<t:${unix}:F> (<t:${unix}:R>)`;
}

export default {
  level: 'mod',
  data: new SlashCommandBuilder()
    .setName('event-admin')
    .setDescription('View and manage ECA scheduled events')
    .addSubcommand((sub) => sub.setName('list').setDescription('Show upcoming scheduled events'))
    .addSubcommand((sub) =>
      sub
        .setName('add-test')
        .setDescription('Schedule a test message in this channel')
        .addStringOption((option) =>
          option.setName('name').setDescription('Unique event name').setRequired(true)
        )
        .addStringOption((option) =>
          option.setName('message').setDescription('Message to send').setRequired(true)
        )
        .addIntegerOption((option) =>
          option
            .setName('minutes')
            .setDescription('Minutes from now (and between repeats)')
            .setRequired(true)
            .setMinValue(1)
        )
        .addIntegerOption((option) =>
          option
            .setName('repeat')
            .setDescription('Total number of times to send (default 1)')
            .setMinValue(1)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName('remove')
        .setDescription('Cancel a scheduled event')
        .addStringOption((option) =>
          option.setName('name').setDescription('Event name').setRequired(true)
        )
    ),
  execute: async (interaction: EcaInteraction) => {
    const subcommand = interaction.options.getSubcommand();

    if (subcommand === 'list') {
      const events = listEvents();
      if (events.length === 0) {
        await interaction.reply({ ephemeral: true, content: 'No events scheduled.' });
        return;
      }
      const lines = events.slice(0, LIST_LIMIT).map((e) => {
        const repeat =
          e.kind === 'once'
            ? ''
            : e.times === Infinity
              ? ' · repeats forever'
              : ` · ${e.times} runs left`;
        return `**${e.name}**: ${discordTime(e.runAt)}${repeat}`;
      });
      if (events.length > LIST_LIMIT) lines.push(`…and ${events.length - LIST_LIMIT} more`);
      await interaction.reply({ ephemeral: true, content: lines.join('\n') });
      return;
    }

    if (subcommand === 'add-test') {
      const channel = interaction.channel as TextChannel | null;
      if (!channel || channel.type !== 'GUILD_TEXT') {
        await interaction.reply({
          ephemeral: true,
          content: 'Run this in the text channel you want the test message posted in.',
        });
        return;
      }

      const name = interaction.options.getString('name', true);
      const message = interaction.options.getString('message', true);
      const minutes = interaction.options.getInteger('minutes', true);
      const repeat = interaction.options.getInteger('repeat') ?? 1;

      const base = {
        name,
        runAt: now().plus({ minutes }),
        run: async () => {
          await channel.send({ content: message });
        },
      };

      try {
        addEvent(
          repeat === 1
            ? { ...base, kind: 'once' }
            : { ...base, kind: 'repeating', times: repeat, next: (p) => p.plus({ minutes }) }
        );
      } catch (e) {
        await interaction.reply({ ephemeral: true, content: (e as Error).message });
        return;
      }

      await interaction.reply({
        ephemeral: true,
        content: `Scheduled **${name}** for ${discordTime(base.runAt)}`,
      });
      return;
    }

    if (subcommand === 'remove') {
      const name = interaction.options.getString('name', true);
      await interaction.reply({
        ephemeral: true,
        content: removeEvent(name) ? `Removed **${name}**.` : `No event named **${name}**.`,
      });
      return;
    }
  },
} as EcaSlashCommand;
