import { IPageSelectionInformation } from "../models/page-selection-information";
import { ITokenInformation } from "../models/token-information";
import { Actions } from "../types";

interface PdfViewerState {
    loading: boolean;
    tokenInformationMap: Map<number, ITokenInformation>;
    fileArray: Uint8Array | null;
    pageToSelectionMap: {[index: number]: IPageSelectionInformation};
    currentSelectedIndex: number;
    activeStep: number;
    caseStudySubmissionInProgress: boolean;
}

const initialState = {
    loading: false,
    tokenInformationMap: new Map(),
    fileArray: null,
    pageToSelectionMap: {},
    currentSelectedIndex: -1,
    activeStep: 0,
    caseStudySubmissionInProgress: false
} as PdfViewerState;

const pdfViewerReducer = (state = initialState, action: Actions): PdfViewerState => {
    switch (action.type) {
        case 'START_EXTRACT_FILE_INFORMATION': {
            return {
                ...state,
                loading: true
            }
        }
        case 'FINISH_EXTRACT_FILE_INFORMATION': {
            const { fileArray, fileInformation } = action;
            return {
                ...state,
                loading: false,
                tokenInformationMap: fileInformation,
                fileArray
            }
        }
        case 'CHANGE_INDEX': {
            if (!state.pageToSelectionMap[action.index]) {
                return {
                    ...state,
                    currentSelectedIndex: action.index,
                    pageToSelectionMap: {
                        ...state.pageToSelectionMap,
                        [action.index]: {
                            numTokensSelected: 0,
                            numWordsSelected: 0,
                            selectedPages: [],
                        }
                    }
                }
            }
            return {
                ...state,
                currentSelectedIndex: action.index
            }
        }
        case 'PAGE_SELECTION': {
            if (!state.pageToSelectionMap[state.currentSelectedIndex]) {
                return {
                    ...state,
                    pageToSelectionMap: {
                        ...state.pageToSelectionMap,
                        [state.currentSelectedIndex]: {
                            ...state.pageToSelectionMap[state.currentSelectedIndex],
                            selectedPages: [action.pageIndex],
                            numWordsSelected: state.tokenInformationMap!.get(action.pageIndex)!.numWords,
                            numTokensSelected: state.tokenInformationMap!.get(action.pageIndex)!.numTokens
                        }
                    }
                }
            }
            const {
                selectedPages,
                numWordsSelected,
                numTokensSelected
            } = state.pageToSelectionMap[state.currentSelectedIndex];
            const pageIsSelected = selectedPages.includes(action.pageIndex);
            const newSelectedPages = pageIsSelected 
                ? selectedPages.filter(page => page !== action.pageIndex)
                : [...selectedPages, action.pageIndex];
            const newNumWordsSelected = pageIsSelected
                ? numWordsSelected - state.tokenInformationMap!.get(action.pageIndex)!.numWords
                : numWordsSelected + state.tokenInformationMap!.get(action.pageIndex)!.numWords;
            const newNumTokensSelected = pageIsSelected
                ? numTokensSelected - state.tokenInformationMap!.get(action.pageIndex)!.numTokens
                : numTokensSelected + state.tokenInformationMap!.get(action.pageIndex)!.numTokens;
            return {
                ...state,
                pageToSelectionMap: {
                    ...state.pageToSelectionMap,
                    [state.currentSelectedIndex]: {
                        ...state.pageToSelectionMap[state.currentSelectedIndex],
                        selectedPages: newSelectedPages,
                        numTokensSelected: newNumTokensSelected,
                        numWordsSelected: newNumWordsSelected
                    }
                }
            }
        }
        case 'APPLY_PAGE_SELECTION_TO_ALL': {
            const newPageToSelectionMap = {
                ...state.pageToSelectionMap
            }
            const toReplicate = newPageToSelectionMap[action.customPromptIndex + 1];
            for (let i = 1; i <= action.numCustomPrompts; ++i) {
                if (i - 1 === action.customPromptIndex)
                    continue;
                newPageToSelectionMap[i] = {
                    ...toReplicate,
                    selectedPages: [...toReplicate.selectedPages]
                }
            }
            return {
                ...state,
                pageToSelectionMap: newPageToSelectionMap
            }
        }
        case 'COMPLETE_REFRESH_PDF_VIEWER': {
            return {
                ...state,
                ...initialState
            }
        }
        case 'CHANGE_ACTIVE_STEP': {
            return {
                ...state,
                activeStep: action.activeStep
            }
        }
        case 'SUBMIT_CASE_STUDY_JOB_INITIATE': {
            return {
                ...state,
                caseStudySubmissionInProgress: true
            }
        }
        case 'SUBMIT_CASE_STUDY_JOB_SUCCESS': {
            return {
                ...state,
                caseStudySubmissionInProgress: false,
                pageToSelectionMap: {}
            }
        }
        case 'SUBMIT_CASE_STUDY_JOB_FAILURE': {
            return {
                ...state,
                ...initialState,
                pageToSelectionMap: {}
            }
        }
        case 'DELETE_CUSTOM_PROMPT': {
            if (state.currentSelectedIndex < 1) {
                return {
                    ...state
                }
            }
            const numberOfPrompts = action.numPrompts;
            if (numberOfPrompts <= 1) {
                return {
                    ...state,
                    pageToSelectionMap: {
                        0: state.pageToSelectionMap[0]
                    }
                }
            }
            const newState = { ...state };
            for (let i = action.promptIdx + 1; i < numberOfPrompts; ++i) {
                if (!newState.pageToSelectionMap[i + 1])
                    continue;
                newState.pageToSelectionMap[i] = { ...newState.pageToSelectionMap[i + 1] };
            }
            delete newState.pageToSelectionMap[numberOfPrompts];
            if (newState.currentSelectedIndex === numberOfPrompts)
                newState.currentSelectedIndex = numberOfPrompts - 1;
            newState.pageToSelectionMap[newState.currentSelectedIndex] ||= {
                numTokensSelected: 0,
                numWordsSelected: 0,
                selectedPages: []
            };
            return newState;
        }
        default:
            return state;
    }
}

export default pdfViewerReducer;