import { IUserChatBot } from "../models/user-chatbot";
import { Actions } from "../types";

interface UsersChatbotState {
    chatbots: IUserChatBot[] | null;
    loading: boolean;
}

const initialState = {
    chatbots: null,
    loading: false
} as UsersChatbotState;

const userChatbotReducer = (state = initialState, action: Actions): UsersChatbotState => {
    switch (action.type) {
        case 'RETRIEVE_USERS_CHATBOTS_INITIATE': {
            return {
                ...state,
                loading: action.loading
            }
        }
        case 'RETRIEVE_USERS_CHATBOTS_FAILURE': {
            return {
                ...state,
                loading: false,
                chatbots: []
            }
        }
        case 'RETRIEVE_USERS_CHATBOTS_SUCCESS': {
            const { chatbots } = action;
            return {
                ...state,
                loading: false,
                chatbots
            }
        }
        case 'DELETE_USERS_CHATBOT_SUCCESS': {
            if (!state.chatbots)
                return state;
            const { id: chatbotId } = action;
            return {
                ...state,
                chatbots: state.chatbots.filter(chatbot => chatbot.id !== chatbotId)
            }
        }
        default:
            return state;
    }
}

export default userChatbotReducer;