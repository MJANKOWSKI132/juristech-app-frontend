import { Actions } from "../types";

interface ICompletedProcessesState {
    caseStudyAnalysis: number | null;
    pdfChat: number | null;
    pdfChatMessage: number | null;
    loading: boolean;
    freeCaseStudyAnalysisAddOn: number;
    freePdfChatAddOn: number;
    freePdfChatMessageAddOn: number;
}

const initialState = {
    caseStudyAnalysis: null,
    pdfChat: null,
    pdfChatMessage: null,
    loading: false,
    freeCaseStudyAnalysisAddOn: 10,
    freePdfChatAddOn: 10,
    freePdfChatMessageAddOn: 20
} as ICompletedProcessesState;

const completedProcessReducer = (state = initialState, action: Actions): ICompletedProcessesState => {
    switch (action.type) {
        case "RETRIEVE_COMPLETED_PROCESSES_SUCCESS": {
            return {
                ...state,
                caseStudyAnalysis: action.caseStudyAnalysis,
                pdfChat: action.pdfChat,
                pdfChatMessage: action.pdfChatMessage,
                loading: false
            }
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
        case 'RETRIEVE_FREE_ADD_ON_DATA': {
            return {
                ...state,
                freePdfChatAddOn: action.pdfChat,
                freePdfChatMessageAddOn: action.pdfChatMessage,
                freeCaseStudyAnalysisAddOn: action.caseStudyAnalysis
            }
        }
        case 'SET_COMPLETED_PROCESSES': {
            const newState = { ...state };
            if (action.caseStudyAnalysis)
                newState.caseStudyAnalysis = action.caseStudyAnalysis;
            if (action.pdfChat)
                newState.pdfChat = action.pdfChat;
            if (action.pdfChatMessage)
                newState.pdfChatMessage = action.pdfChatMessage;
            return newState;
        }
        default:
            return state;
    }
}

export default completedProcessReducer;