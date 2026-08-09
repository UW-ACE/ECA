import aceOffSchema from '../Schemas/ace-offs';

/**
 * Returns the queue of future ace-off themes, ordered soonest-first.
 */
export async function getQueue(): Promise<string[]> {
  let entries: any[] = [];
  try {
    entries = await aceOffSchema.find({}).sort({ position: 1 });
  } catch (e) {
    console.error(e);
  }

  return entries.map((entry) => entry.message);
}

/**
 * Appends a theme to the back of the queue.
 * @returns false (without writing anything) if text is blank or whitespace-only
 */
export async function addTheme(text: string): Promise<boolean> {
  const trimmed = text.trim();
  if (!trimmed) return false;

  let entries: any[] = [];
  try {
    entries = await aceOffSchema.find({}).sort({ position: -1 }).limit(1);
  } catch (e) {
    console.error(e);
  }

  const nextPosition = entries.length > 0 ? entries[0].position + 1 : 0;

  try {
    await new aceOffSchema({ message: trimmed, position: nextPosition }).save();
  } catch (e) {
    console.error(e);
    return false;
  }
  return true;
}

/**
 * Removes the theme at the given 1-based index (as seen in the queue's sorted order).
 * @returns the removed theme's text, or null if the index is out of range
 */
export async function removeThemeAt(index: number): Promise<string | null> {
  let entries: any[] = [];
  try {
    entries = await aceOffSchema.find({}).sort({ position: 1 });
  } catch (e) {
    console.error(e);
    return null;
  }

  const entry = entries[index - 1];
  if (!entry) return null;

  try {
    await aceOffSchema.deleteOne({ _id: entry._id });
  } catch (e) {
    console.error(e);
    return null;
  }
  return entry.message;
}
