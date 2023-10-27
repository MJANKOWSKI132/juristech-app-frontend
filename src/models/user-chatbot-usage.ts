import { IChat } from "./chat";

export type IUsage = Exclude<IChat, 'chatbotUsedId'> & { appId: string, username?: string }