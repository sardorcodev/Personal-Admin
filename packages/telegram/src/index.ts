export const telegramCommands = [
  "start",
  "help",
  "status",
  "proposals",
  "approve",
  "reject",
  "stop",
] as const;

export type TelegramCommand = (typeof telegramCommands)[number];

export interface TelegramIdentity {
  readonly botId: string;
  readonly telegramUserId: string;
  readonly telegramChatId: string;
}
