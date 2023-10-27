import { IFileUsed } from "./file-used";
import { IUsage } from "./user-chatbot-usage";

export interface IUserChatBot {
    id: string;
    calibrationMessage?: string;
    filesUsed: IFileUsed[];
    name: string;
    timeCreated: Date;
    timeCreationEnded: Date;
    timeCreationStarted: Date;
    timeLastModified: Date;
    usage?: IUsage[];
}