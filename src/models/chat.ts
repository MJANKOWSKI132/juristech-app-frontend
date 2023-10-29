export interface IChat {
    id: string;
    title: string;
    fileUrl: string;
    chatbotUsedId?: string;
    chatbotType?: string;
    chatbotName?: string;
    timeCreated?: Date;
    timeLastModified?: Date;
}