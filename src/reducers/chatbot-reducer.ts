import { IChatbot } from "../models/chatbot";
import { Actions } from "../types";

interface ChatbotState {
    chatbots: IChatbot[] | null;
    loading: boolean;
}

const initialState = {
    chatbots: null,
    loading: false
} as ChatbotState;

const chatbotReducer = (state = initialState, action: Actions): ChatbotState => {
    switch (action.type) {
        case 'RETRIEVE_CHATBOT_INITIATE': {
            return {
                ...state,
                loading: true
            }
        }
        case 'RETRIEVE_CHATBOTS_SUCCESS': {
            return {
                ...state,
                loading: false,
                chatbots: action.chatbots
            }
        }
        case 'RETRIEVE_CHATBOTS_FAILURE': {
            return {
                ...state,
                loading: false,
                chatbots: []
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

export default chatbotReducer;