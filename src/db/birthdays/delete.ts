import birthdaySchema from '../Schemas/birthday';
import type { Snowflake } from 'discord.js';

/**
 * Delete a user's birthday entry.
 * @param userid Discord user id (Snowflake)
 * @returns true if a birthday was deleted, false if there was none or the delete failed
 */
export async function deleteBirthdayByID(userid: Snowflake): Promise<boolean> {
  try {
    const result = await birthdaySchema.deleteOne({ userid });
    console.log(`[LOG] Deleted birthday for user ${userid}`);
    return result.deletedCount > 0;
  } catch (e) {
    console.error(`[ERROR] Failed to delete birthday for user ${userid} from MongoDB`);
    console.error(e);
    return false;
  }
}
