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
        default:
            return state;
    }
}

export default chatbotReducer;