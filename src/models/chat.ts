import { IChatMessage } from "./chat-message";

export interface IChat {
    id: string;
    title: string;
    fileUrl: string;
    sourceId: string;
    timeCreated: Date;
    timeLastModified: Date;
    messages?: IChatMessage[];
}