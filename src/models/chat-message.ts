export interface IChatMessage {
    id?: string;
    content: string;
    timeSent: Date;
    timeSentStr?: string;
    role: "assistant" | "user";
    chatId: string;
    pageNumbers?: number[];
    nextQuestions?: string[];
}