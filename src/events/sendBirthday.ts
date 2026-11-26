import 'dotenv/config';
import { getCurrentDate, nextDailyAt } from '../helpers/time';
import { addEvent } from '../scheduler/scheduler';
import { sendMessageToServer } from '../helpers/message';
import { CHANNEL_GENERAL } from '../helpers/channelConstants';
import { getBirthdaysByMonthDay } from '../db/birthdays/get';
import { EcaEvent } from '../types';
import { Client } from 'discord.js';

async function sendBirthdayMessage(client: Client<true>, channel: string) {
  const { currMonth, currDay } = getCurrentDate();
  const birthdays = await getBirthdaysByMonthDay(currMonth, currDay);
  // const birthdays = [{ userid: '894019356705562674', month: 1, day: 1 }];

  for (const birthday of birthdays) {
    if (birthdays.length == 0) return;
    const { userid, month, day } = birthday;
    const user = client.users.cache.get(userid);
    const guild = client.guilds.cache.get(process.env.GUILD_ID);
    var isActive = false;
    for (const role_id_str of process.env.ACTIVE_ROLES.split(',')) {
      const role = guild.members.cache.get(userid).roles.cache.get(role_id_str);
      console.log(`Checking role ${role_id_str} for user ${user}:`, role?.id);
      if (role !== undefined) {
        isActive = true;
        break;
      }
    }
    if (!isActive) {
      console.log(
        `Skipping sending happy birthday to ${user} on month: ${month}, day: ${day} -- user is not active`
      );
      continue;
    }

    console.log(`Happy birthday to ${user} on month: ${month}, day: ${day}`);

    try {
      sendMessageToServer(client, channel, `🥳 🎂 Happy ${user} day!!! 🎂 🥳`);
    } catch (e) {
      console.error(e);
    }
  }
}

export default {
  type: 'ready',
  once: true,
  async execute(client: Client<true>) {
    // sendBirthdayMessage(client, CHANNEL_GENERAL);

    if (process.env.ENV === 'DEV') {
      console.log('[EVENT WARNING] sendBirthday turned off in dev');
      return;
    }

    // Every midnight, America/Toronto
    addEvent({
      name: 'birthday',
      kind: 'repeating',
      runAt: nextDailyAt(0, 0),
      times: Infinity,
      next: (prev) => nextDailyAt(0, 0, prev),
      run: (c) => sendBirthdayMessage(c, CHANNEL_GENERAL),
    });
  },
} as EcaEvent;
