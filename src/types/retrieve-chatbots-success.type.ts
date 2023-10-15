import { IChatbot } from "../models/chatbot";

export interface RetrieveChatbotsSuccess {
    type: 'RETRIEVE_CHATBOTS_SUCCESS';
    chatbots: IChatbot[];
}