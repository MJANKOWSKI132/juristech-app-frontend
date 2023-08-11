import { IPageSelectionInformation } from "../models/page-selection-information";
import { IPrompt } from "../models/prompt";
import { ITokenInformation } from "../models/token-information";
import { Actions } from "../types";

interface PdfViewerState {
    loading: boolean;
    tokenInformationMap: Map<number, ITokenInformation>;
    defaultPrompts: IPrompt[];
    customUserPrompts: IPrompt[];
    fileArray: Uint8Array | null;
    pageToSelectionMap: {[index: number]: IPageSelectionInformation};
    currentSelectedIndex: number;
    activeStep: number;
    caseStudySubmissionInProgress: boolean;
}

const initialState = {
    loading: false,
    tokenInformationMap: new Map(),
    defaultPrompts: [],
    customUserPrompts: [],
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
                            selectedContent: ''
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
                        [state.currentSelectedIndex]: {
                            ...state.pageToSelectionMap[state.currentSelectedIndex],
                            selectedPages: [action.pageIndex],
                            numWordsSelected: state.tokenInformationMap!.get(action.pageIndex)!.numWords,
                            numTokensSelected: state.tokenInformationMap!.get(action.pageIndex)!.numTokens,
                            selectedContent: state.tokenInformationMap!.get(action.pageIndex)!.content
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
            const newContent = newSelectedPages
                .map(idx => state.tokenInformationMap!.get(idx)!.content)
                .join("");
            return {
                ...state,
                pageToSelectionMap: {
                    ...state.pageToSelectionMap,
                    [state.currentSelectedIndex]: {
                        ...state.pageToSelectionMap[state.currentSelectedIndex],
                        selectedPages: newSelectedPages,
                        numTokensSelected: newNumTokensSelected,
                        numWordsSelected: newNumWordsSelected,
                        selectedContent: newContent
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
        case 'RETRIEVE_CUSTOM_PROMPTS_INITIATE': {
            return {
                ...state,
                loading: true
            }
        }
        case 'RETRIEVE_CUSTOM_PROMPTS_SUCCESS': {
            return {
                ...state,
                loading: false
            }
        }
        case 'RETRIEVE_CUSTOM_PROMPTS_FAILURE': {
            return {
                ...state,
                loading: false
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
                caseStudySubmissionInProgress: false
            }
        }
        case 'SUBMIT_CASE_STUDY_JOB_FAILURE': {
            return {
                ...state,
                ...initialState
            }
        }
        case 'EDIT_CUSTOM_PROMPT_INITIATE': {
            return {
                ...state,
                loading: true
            }
        }
        case 'EDIT_CUSTOM_PROMPT_SUCCESS': {
            return {
                ...state,
                loading: false
            }
        }
        case 'EDIT_CUSTOM_PROMPT_FAILURE': {
            return {
                ...state,
                loading: false
            }
        }
        default:
            return state;
    }
}

export default pdfViewerReducer;