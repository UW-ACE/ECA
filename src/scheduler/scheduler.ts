import { Client } from 'discord.js';
import { DateTime } from 'luxon';
import { now } from '../helpers/time';

const TICK_MS = 1000;

interface BaseEvent {
  // Unique; used as the ID for removeEvent
  name: string;
  // Next run time
  runAt: DateTime;
  run: (client: Client<true>) => Promise<void>;
}

export interface OneShotEvent extends BaseEvent {
  kind: 'once';
}

export interface RepeatingEvent extends BaseEvent {
  kind: 'repeating';
  // Runs left, including the next one. Infinity = forever.
  times: number;
  // Next run time after a run that was scheduled for `prevRunAt`. Compute this on the wall clock
  // (see helpers/time.ts) rather than adding a fixed duration, or it will drift across DST.
  next: (prevRunAt: DateTime) => DateTime;
}

export type ScheduledEvent = OneShotEvent | RepeatingEvent;

// In memory only: events are lost on restart, and built-in events re-register on startup.
const events = new Map<string, ScheduledEvent>();

/**
 * Adds an event to the schedule.
 *
 * @throws if an event with the same name exists, or a repeating event's `times` isn't a whole
 * number >= 1 (or Infinity)
 */
export function addEvent(event: ScheduledEvent): void {
  if (events.has(event.name)) {
    throw new Error(`An event named "${event.name}" already exists`);
  }
  if (
    event.kind === 'repeating' &&
    !(event.times === Infinity || (Number.isInteger(event.times) && event.times >= 1))
  ) {
    throw new Error(`Repeating event "${event.name}" has invalid times: ${event.times}`);
  }
  events.set(event.name, event);
}

/** Removes the named event. Returns false if there was no such event. */
export function removeEvent(name: string): boolean {
  return events.delete(name);
}

/** All scheduled events, soonest first. */
export function listEvents(): ScheduledEvent[] {
  return Array.from(events.values()).sort((a, b) => a.runAt.toMillis() - b.runAt.toMillis());
}

/** Starts the once-a-second loop that runs due events. Call once, on ready. */
export function startScheduler(client: Client<true>): void {
  setInterval(() => tick(client), TICK_MS);
}

function tick(client: Client<true>): void {
  const current = now();
  for (const event of listEvents()) {
    if (event.runAt > current) break;

    // Reschedule (or remove) before running, so a slow run can't be picked up again next tick.
    if (event.kind === 'repeating' && event.times - 1 > 0) {
      event.times -= 1;
      // If the bot stalled past several run times, skip to the next one in the future.
      let nextRunAt = event.next(event.runAt);
      while (nextRunAt <= current) nextRunAt = event.next(nextRunAt);
      event.runAt = nextRunAt;
    } else {
      events.delete(event.name);
    }

    console.log(`[SCHEDULER] running "${event.name}" at ${current.toISO()}`);
    event.run(client).catch((e) => console.error(`[SCHEDULER] "${event.name}" failed:`, e));
  }
}
