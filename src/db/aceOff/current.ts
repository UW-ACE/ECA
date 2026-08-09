import aceOffCurrentSchema from '../Schemas/ace-off-current';
import type { Snowflake } from 'discord.js';

export interface CurrentTheme {
  message: string;
  messageId: Snowflake;
  postedAt: Date;
}

/**
 * Returns the ace-off theme currently live in #ace-off, or null if none has been posted yet.
 */
export async function getCurrentTheme(): Promise<CurrentTheme | null> {
  let entry: any;
  try {
    entry = await aceOffCurrentSchema.findOne({});
  } catch (e) {
    console.error(e);
  }

  return entry
    ? { message: entry.message, messageId: entry.messageId, postedAt: entry.postedAt }
    : null;
}

/**
 * Records the theme that was just posted to #ace-off as the current theme.
 */
export async function setCurrentTheme(message: string, messageId: Snowflake): Promise<boolean> {
  const postedAt = new Date();

  try {
    await aceOffCurrentSchema.updateOne({}, { message, messageId, postedAt }, { upsert: true });
  } catch (e) {
    console.error(e);
    return false;
  }
  return true;
}
