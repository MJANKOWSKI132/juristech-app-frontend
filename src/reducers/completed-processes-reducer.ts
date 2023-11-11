import { Actions } from "../types";

interface ICompletedProcessesState {
    caseStudyAnalysis: number | null;
    pdfChat: number | null;
    pdfChatMessage: number | null;
    chatbots: number | null;
    loading: boolean;
    isPlusUser: boolean;
    plusExpiryDate?: string;
}

const initialState = {
    caseStudyAnalysis: null,
    pdfChat: null,
    pdfChatMessage: null,
    chatbots: null,
    loading: false,
    isPlusUser: false
} as ICompletedProcessesState;

const completedProcessReducer = (state = initialState, action: Actions): ICompletedProcessesState => {
    switch (action.type) {
        case "RETRIEVE_COMPLETED_PROCESSES_SUCCESS": {
            const newState = {
                ...state,
                caseStudyAnalysis: action.caseStudyAnalysis,
                pdfChat: action.pdfChat,
                pdfChatMessage: action.pdfChatMessage,
                chatbots: action.chatbots,
                loading: false,
                isPlusUser: action.plusUser
            };
            if (!!action.plusExpiryDate) {
                newState.plusExpiryDate = action.plusExpiryDate.toLocaleString('en-US', {
                    day: '2-digit',
                    month: '2-digit',
                    year: '2-digit'
                })
            }
            return newState;
        }
        case 'RETRIEVE_COMPLETED_PROCESSES_INITIATE': {
            return {
                ...state,
                loading: true
            }
        }
        case 'RETRIEVE_COMPLETED_PROCESSES_ERROR': {
            return {
                ...state,
                loading: false
            }
        }
        case 'SET_COMPLETED_PROCESSES': {
            const newState = { ...state };
            if (action.caseStudyAnalysis !== undefined && newState.caseStudyAnalysis !== -1)
                newState.caseStudyAnalysis = action.caseStudyAnalysis;
            if (action.pdfChat !== undefined && newState.pdfChat !== -1)
                newState.pdfChat = action.pdfChat;
            if (action.pdfChatMessage !== undefined && newState.pdfChatMessage !== -1)
                newState.pdfChatMessage = action.pdfChatMessage;
            if (action.chatbots !== undefined && action.chatbots !== -1)
                newState.chatbots = action.chatbots;
            return newState;
        }
        default:
            return state;
    }
}

export default completedProcessReducer;