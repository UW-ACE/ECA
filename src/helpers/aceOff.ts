import { Client, Message, Snowflake, TextChannel, User } from 'discord.js';
import { CHANNEL_ACEOFF, CHANNEL_EXECGENERAL } from './channelConstants';
import { sendMessageToServer } from './message';
import { getCurrentTheme, setCurrentTheme } from '../db/aceOff/current';
import { getQueue, removeThemeAt } from '../db/aceOff/queue';

const AUDIO_EXTENSIONS = ['mp3', 'm4a', 'wav', 'ogg', 'flac', 'aac', 'opus', 'aiff', 'aif', 'wma'];
const MAX_SCAN_PAGES = 10;

function isAudioAttachment(name: string | null, contentType: string | null): boolean {
  if (contentType && contentType.startsWith('audio/')) return true;
  if (!name) return false;
  const ext = name.split('.').pop()?.toLowerCase();
  return !!ext && AUDIO_EXTENSIONS.includes(ext);
}

/**
 * The earliest non-bot message in #ace-off with an audio attachment, posted since (i.e. strictly
 * after) the given message id -- or null if there isn't one. Paginates forward in pages of 100,
 * oldest-first, capped so a busy channel can't spin forever.
 */
export async function findFirstAudioSubmissionSince(
  client: Client<true>,
  afterMessageId: Snowflake
): Promise<Message | null> {
  const channel = client.channels.cache.get(CHANNEL_ACEOFF) as TextChannel | undefined;
  if (!channel) throw new Error(`Channel ${CHANNEL_ACEOFF} not found`);

  let after = afterMessageId;
  for (let page = 0; page < MAX_SCAN_PAGES; page++) {
    const messages = await channel.messages.fetch({ after, limit: 100 });
    if (messages.size === 0) return null;

    for (const message of messages.first(messages.size)) {
      if (message.author.bot) continue;
      for (const attachment of message.attachments.first(message.attachments.size)) {
        if (isAudioAttachment(attachment.name, attachment.contentType)) return message;
      }
    }

    // messages.fetch({ after }) returns oldest-first; the last entry is the highest id seen
    after = messages.last().id;
    if (messages.size < 100) return null;
  }

  return null;
}

/**
 * Builds the rendered ace-off theme post text, shared by /aceofftheme and
 * /aceofftheme-admin add so both produce identically formatted posts.
 * Pass null for creditedUser to omit the "suggested by" credit line.
 */
export function buildThemePost(theme: string, emojis: string, creditedUser: User | null): string {
  return creditedUser
    ? `This week's theme is **${theme}** ${emojis} suggested by ${creditedUser}!`
    : `This week's theme is **${theme}** ${emojis}!`;
}

/**
 * Formats the time elapsed since `date` as "X day(s), HH:MM:SS", for /aceofftheme-admin list.
 */
export function formatElapsedSince(date: Date): string {
  const totalSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (n: number) => n.toString().padStart(2, '0');

  return `${days} day${days === 1 ? '' : 's'}, ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

/**
 * 1-based numbered rendering of the queue, shared by /aceofftheme-admin list.
 */
export function renderQueue(themes: string[]): string {
  if (themes.length === 0) return 'The ace-off theme queue is empty! Ask members to suggest more!';
  return themes.map((theme, i) => `${i + 1}. ${theme}`).join('\n');
}

/**
 * Cycles to the next ace-off theme, unless nobody has submitted an audio file in #ace-off since
 * the current theme was posted (skipped, unless force is set). Returns a human-readable summary.
 */
export async function cycleAceOffTheme(client: Client<true>, force: boolean): Promise<string> {
  const current = await getCurrentTheme();

  if (!force && current) {
    let hasSubmission: boolean;
    try {
      hasSubmission = (await findFirstAudioSubmissionSince(client, current.messageId)) !== null;
    } catch (e) {
      console.error('Failed to check for ace-off submissions, cycling anyway:', e);
      hasSubmission = true;
    }

    if (!hasSubmission) {
      const notice = `No submissions for the current ace-off theme ("${current.message}") -- keeping it up another week.`;
      // current.message may contain a "suggested by @user" mention (see buildThemePost) --
      // quoting it back here shouldn't re-ping that person, so mention parsing is disabled.
      sendMessageToServer(client, CHANNEL_EXECGENERAL, {
        content: notice,
        allowedMentions: { parse: [] },
      });
      sendMessageToServer(client, CHANNEL_ACEOFF, {
        content: `⏰ Reminder! This week's theme is still open -- send in your submissions before it cycles!\n${current.message}`,
        allowedMentions: { parse: [] },
      });
      return notice;
    }
  }

  const queue = await getQueue();
  if (queue.length === 0) {
    const notice = 'The ace-off theme queue is empty!';
    sendMessageToServer(client, CHANNEL_EXECGENERAL, notice);
    return notice;
  }
  const nextTheme = queue[0];

  const posted = await sendMessageToServer(client, CHANNEL_ACEOFF, nextTheme);
  await setCurrentTheme(nextTheme, posted.id);
  await removeThemeAt(1);

  return `Cycled to the next ace-off theme: ${nextTheme}`;
}
