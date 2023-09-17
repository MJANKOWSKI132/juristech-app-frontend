import { Actions } from "../types";

interface ICompletedProcessesState {
    caseStudyAnalysis: number | null;
    pdfChat: number | null;
    pdfChatMessage: number | null;
    loading: boolean;
}

const initialState = {
    caseStudyAnalysis: null,
    pdfChat: null,
    pdfChatMessage: null,
    loading: false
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
        default:
            return state;
    }
}

export default completedProcessReducer;