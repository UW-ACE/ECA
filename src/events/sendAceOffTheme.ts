import 'dotenv/config';
import { nextWeeklyAt } from '../helpers/time';
import { cycleAceOffTheme } from '../helpers/aceOff';
import { addEvent } from '../scheduler/scheduler';
import { EcaEvent } from '../types';
import { Client } from 'discord.js';

const SATURDAY = 6;

export default {
  type: 'ready',
  once: true,
  async execute(client: Client<true>) {
    if (process.env.ENV === 'DEV') {
      console.log('[EVENT WARNING] sendAceOffTheme turned off in dev');
      return;
    }

    // Every Saturday at noon, America/Toronto
    addEvent({
      name: 'ace-off-theme',
      kind: 'repeating',
      runAt: nextWeeklyAt(SATURDAY, 12, 0),
      times: Infinity,
      next: (prev) => nextWeeklyAt(SATURDAY, 12, 0, prev),
      run: async (c) => console.log('[ACE OFF]', await cycleAceOffTheme(c, false)),
    });
  },
} as EcaEvent;
