import { DateTime } from 'luxon';

// All of ECA's wall-clock scheduling happens in this zone (Waterloo, ON).
// `Canada/Eastern` is a legacy alias of this; `America/New_York` has the same rules but is the
// wrong label for Ontario.
export const TIMEZONE = 'America/Toronto';

/** The current moment, in TIMEZONE. */
export function now(): DateTime {
  return DateTime.now().setZone(TIMEZONE);
}

/**
 * The first hh:mm (TIMEZONE wall clock) strictly after `after`.
 *
 * Computed on the wall clock rather than by adding 24h, so it stays correct across DST changes.
 */
export function nextDailyAt(hour: number, minute: number, after: DateTime = now()): DateTime {
  const from = after.setZone(TIMEZONE);
  let candidate = from.set({ hour, minute, second: 0, millisecond: 0 });
  if (candidate <= from) candidate = candidate.plus({ days: 1 }).set({ hour, minute });
  return candidate;
}

/**
 * The first `weekday` hh:mm (TIMEZONE wall clock) strictly after `after`.
 *
 * @param weekday 1 = Monday ... 7 = Sunday (ISO / luxon numbering)
 */
export function nextWeeklyAt(
  weekday: number,
  hour: number,
  minute: number,
  after: DateTime = now()
): DateTime {
  const from = after.setZone(TIMEZONE);
  let candidate = from
    .plus({ days: (weekday - from.weekday + 7) % 7 })
    .set({ hour, minute, second: 0, millisecond: 0 });
  if (candidate <= from) candidate = candidate.plus({ weeks: 1 }).set({ hour, minute });
  return candidate;
}

export interface CurrentDate {
  currMonth: number;
  currDay: number;
}

export function getCurrentDate(): CurrentDate {
  const date = now();
  return { currMonth: date.month, currDay: date.day };
}
