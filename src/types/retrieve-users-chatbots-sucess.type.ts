import { IUserChatBot } from "../models/user-chatbot";

export interface RetrieveUsersChatbotsSuccess {
    type: 'RETRIEVE_USERS_CHATBOTS_SUCCESS';
    chatbots: IUserChatBot[];
}