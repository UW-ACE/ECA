import { SlashCommandBuilder } from '@discordjs/builders';
import {
  Modal,
  TextInputComponent,
  MessageActionRow,
  ModalSubmitInteraction,
  TextChannel,
  Message,
} from 'discord.js';
import { EcaInteraction, EcaSlashCommand } from '../types';

// How long to wait for the admin to submit the modal before giving up.
const MODAL_TIMEOUT_MS = 10 * 60 * 1000;

/**
 * Pulls the channel and message IDs out of a Discord message link
 * (https://discord.com/channels/<guild>/<channel>/<message>), or null if it isn't one.
 */
function parseMessageLink(input: string): { channelId: string; messageId: string } | null {
  const m = input.trim().match(/channels\/(?:\d+|@me)\/(\d+)\/(\d+)/);
  return m ? { channelId: m[1], messageId: m[2] } : null;
}

/** Narrows a channel to a guild text channel, or null if it isn't one. */
function asTextChannel(channel: unknown): TextChannel | null {
  return channel && (channel as TextChannel).type === 'GUILD_TEXT'
    ? (channel as TextChannel)
    : null;
}

/**
 * Opens a single-field paragraph modal and waits for this admin to submit it.
 * Returns the submitted interaction (so the caller can reply on it) and the entered content,
 * or null if the modal timed out / was dismissed.
 */
async function promptForContent(
  interaction: EcaInteraction,
  opts: { idPrefix: string; title: string; label: string; initialValue?: string }
): Promise<{ submitted: ModalSubmitInteraction; content: string } | null> {
  const customId = `${opts.idPrefix}:${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  const input = new TextInputComponent()
    .setCustomId('content')
    .setLabel(opts.label.slice(0, 45))
    .setStyle('PARAGRAPH')
    .setRequired(true)
    .setMaxLength(2000); // Discord's max length for a bot message
  if (opts.initialValue) input.setValue(opts.initialValue);

  const modal = new Modal()
    .setCustomId(customId)
    .setTitle(opts.title.slice(0, 45))
    .addComponents(new MessageActionRow<TextInputComponent>().addComponents(input));

  await interaction.showModal(modal);

  const submitted = await interaction
    .awaitModalSubmit({
      time: MODAL_TIMEOUT_MS,
      filter: (i) => i.customId === customId && i.user.id === interaction.user.id,
    })
    .catch(() => null);
  if (!submitted) return null;

  return { submitted, content: submitted.fields.getTextInputValue('content') };
}

export default {
  level: 'mod',
  data: new SlashCommandBuilder()
    .setName('eca-message')
    .setDescription('Send or edit messages as ECA')
    .addSubcommand((sub) =>
      sub
        .setName('edit')
        .setDescription('Edit a message ECA previously sent, in an editable popup')
        .addStringOption((option) =>
          option
            .setName('message')
            .setDescription(
              'Message link (right-click / long-press the message -> Copy Message Link)'
            )
            .setRequired(true)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName('send')
        .setDescription('Send a new message as ECA, in this channel, composed in an editable popup')
    ),
  execute: async (interaction: EcaInteraction) => {
    const subcommand = interaction.options.getSubcommand();

    if (subcommand === 'edit') {
      const link = parseMessageLink(interaction.options.getString('message', true));
      if (!link) {
        await interaction.reply({
          ephemeral: true,
          content:
            "That doesn't look like a message link. Right-click / long-press the message and pick Copy Message Link.",
        });
        return;
      }

      const channel = asTextChannel(
        await interaction.guild.channels.fetch(link.channelId).catch(() => null)
      );
      if (!channel) {
        await interaction.reply({
          ephemeral: true,
          content: "That link doesn't point to a text channel I can edit in.",
        });
        return;
      }

      let message: Message;
      try {
        message = await channel.messages.fetch(link.messageId);
      } catch {
        await interaction.reply({
          ephemeral: true,
          content: `Could not find that message in ${channel.toString()}.`,
        });
        return;
      }

      if (message.author.id !== interaction.client.user.id) {
        await interaction.reply({
          ephemeral: true,
          content: "That message wasn't sent by ECA, so it can't be edited.",
        });
        return;
      }

      const result = await promptForContent(interaction, {
        idPrefix: 'eca-message-edit',
        title: 'Edit ECA message',
        label: 'Message content (max 2000 characters)',
        initialValue: message.content || '',
      });
      if (!result) return;

      try {
        await message.edit({ content: result.content });
        await result.submitted.reply({ ephemeral: true, content: `Edited: ${message.url}` });
      } catch (e) {
        console.error('eca-message edit failed:', e);
        await result.submitted.reply({
          ephemeral: true,
          content: 'Failed to edit that message.',
        });
      }
      return;
    }

    if (subcommand === 'send') {
      const channel = asTextChannel(interaction.channel);
      if (!channel) {
        await interaction.reply({
          ephemeral: true,
          content: 'Run this in the text channel you want ECA to post in.',
        });
        return;
      }

      const result = await promptForContent(interaction, {
        idPrefix: 'eca-message-send',
        title: 'Send message as ECA',
        label: 'Message content (max 2000 characters)',
      });
      if (!result) return;

      try {
        const sent = await channel.send({ content: result.content });
        await result.submitted.reply({ ephemeral: true, content: `Sent: ${sent.url}` });
      } catch (e) {
        console.error('eca-message send failed:', e);
        await result.submitted.reply({
          ephemeral: true,
          content: 'Failed to send that message.',
        });
      }
      return;
    }
  },
} as EcaSlashCommand;
