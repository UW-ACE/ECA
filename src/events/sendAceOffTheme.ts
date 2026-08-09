import 'dotenv/config';
import { getTime } from '../helpers/time';
import { cycleAceOffTheme } from '../helpers/aceOff';
import { EcaEvent } from '../types';
import { Client } from 'discord.js';

const dayInMs = 86400000;
const weekInMs = 604800000;
const noonInMs = 43200000;
const estOffset = process.env.ENV === 'DEV' ? 5 * 60 * 60 * 1000 : 0;

export default {
  type: 'ready',
  once: true,
  async execute(client: Client<true>) {
    if (process.env.ENV === 'DEV') {
      console.log('[EVENT WARNING] sendAceOffTheme turned off in dev');
      return;
    }

    const date = getTime();
    const msPassed = (date.getTime() - estOffset) % dayInMs;
    let msToWait = msPassed > noonInMs ? dayInMs - msPassed + noonInMs : noonInMs - msPassed;
    const beforeNoon = date.getHours() < 12;
    const currDay = date.getDay();

    if (beforeNoon) {
      msToWait += ((6 - (currDay - 1)) % 7) * dayInMs;
    } else {
      msToWait += (6 - currDay) * dayInMs;
    }

    console.log(
      `[ACE OFF] waiting time in ms: ${msToWait}`,
      `[ACE OFF] waiting time in minutes: ${msToWait / 1000 / 60}`
    );

    // Wait until noon the next day
    setTimeout(async () => {
      console.log('noon! (set timeout)', await cycleAceOffTheme(client, false));
      // wait a week, repeat weekly
      setInterval(async () => {
        console.log('(set interval)', await cycleAceOffTheme(client, false));
      }, weekInMs);
    }, msToWait);
  },
} as EcaEvent;
