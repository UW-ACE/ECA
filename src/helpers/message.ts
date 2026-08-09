import { Client, TextChannel, Message, MessagePayload, MessageOptions, Channel } from 'discord.js';

function isSnowflake(s: string): boolean {
  return /^\d{17,20}$/.test(s);
}

function resolveTextChannel(client: Client<true>, channelIdOrName: string): TextChannel {
  const ch = (
    isSnowflake(channelIdOrName)
      ? client.channels.cache.get(channelIdOrName)
      : client.channels.cache.find(
          (c) => (c as Channel).type === 'GUILD_TEXT' && (c as TextChannel).name === channelIdOrName
        )
  ) as Channel | undefined;

  if (!ch) throw new Error(`Channel ${channelIdOrName} not found`);
  // Discord channel types in v13 use string literals like 'GUILD_TEXT'
  if (ch.type !== 'GUILD_TEXT') throw new Error(`Channel ${channelIdOrName} is not a text channel`);
  return ch as TextChannel;
}

export function sendMessageToServer(
  client: Client<true>,
  inputChannel: string,
  message: string | MessagePayload | MessageOptions
): Promise<Message> {
  const textChannel = resolveTextChannel(client, inputChannel);
  return textChannel.send(message).catch((e) => {
    console.log('message did not send to server: ', message, e);
    throw e;
  });
}

export function sendEmbedToServer(
  client: Client<true>,
  inputChannel: string,
  embed: unknown
): Promise<Message> {
  const textChannel = resolveTextChannel(client, inputChannel);
  return textChannel.send({ embeds: [embed as any] }).catch((e) => {
    console.log('embed did not send to server: ', e);
    throw e;
  });
}
