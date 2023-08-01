import { Actions } from "../types";

interface CaseStudyAnalysisState {
    caseIdentifier: string | null;
}

const initialState = {
    caseIdentifier: null
} as CaseStudyAnalysisState;

const caseStudyAnalysisReducer = (state = initialState, action: Actions): CaseStudyAnalysisState => {
    switch (action.type) {
        case "START_CASE_STUDY_ANALYSIS": {
            return {
                ...state,
                caseIdentifier: action.caseIdentifier
            }
        }
        case "FINISH_CASE_STUDY_ANALYSIS": {
            return {
                ...state,
                caseIdentifier: null
            }
        }
        default:
            return state;
    }
}

export default caseStudyAnalysisReducer;