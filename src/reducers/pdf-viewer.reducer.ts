import { IPrompt } from "../models/prompt";
import { ITokenInformation } from "../models/token-information";
import { Actions } from "../types";

interface PdfViewerState {
    analysisContent: string | null;
    loading: boolean;
    numWordsSelected: number;
    numTokensSelected: number;
    selectedPages: number[];
    tokenInformationMap: Map<number, ITokenInformation>;
    defaultPrompts: IPrompt[];
    customUserPrompts: IPrompt[];
    fileArray: Uint8Array | null
}

const initialState = {
    analysisContent: null,
    loading: false,
    numWordsSelected: 0,
    numTokensSelected: 0,
    selectedPages: [],
    tokenInformationMap: new Map(),
    defaultPrompts: [],
    customUserPrompts: [],
    fileArray: null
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
        case 'PAGE_SELECTION': {
            const pageIsSelected = state.selectedPages.includes(action.pageIndex);
            const newSelectedPages = pageIsSelected 
                ? state.selectedPages.filter(page => page !== action.pageIndex)
                : [...state.selectedPages, action.pageIndex];
            const newNumWordsSelected = pageIsSelected
                ? state.numWordsSelected - state.tokenInformationMap!.get(action.pageIndex)!.numWords
                : state.numWordsSelected + state.tokenInformationMap!.get(action.pageIndex)!.numWords;
            const newNumTokensSelected = pageIsSelected
                ? state.numTokensSelected - state.tokenInformationMap!.get(action.pageIndex)!.numTokens
                : state.numTokensSelected + state.tokenInformationMap!.get(action.pageIndex)!.numTokens;
            return {
                ...state,
                selectedPages: newSelectedPages,
                numWordsSelected: newNumWordsSelected,
                numTokensSelected: newNumTokensSelected
            }
        }
        case 'REFRESH_PDF_VIEWER': {
            return {
                ...state,
                numTokensSelected: 0,
                numWordsSelected: 0,
                selectedPages: []
            }
        }
        case 'COMPLETE_REFRESH_PDF_VIEWER': {
            return initialState;
        }
        case 'START_RETRIEVE_DEFAULT_PROMPTS': {
            return {
                ...state,
                loading: true
            }
        }
        case 'FINISH_RETRIEVE_DEFAULT_PROMPTS': {
            return {
                ...state,
                loading: false
            }
        }
        case 'START_RETRIEVE_CUSTOM_PROMPTS': {
            return {
                ...state,
                loading: true
            }
        }
        case 'FINISH_RETRIEVE_CUSTOM_PROMPTS': {
            return {
                ...state,
                loading: false
            }
        }
        case 'CONTENT_SELECTED': {
            return {
                ...state,
                analysisContent: action.contentToBeAnalysed
            }
        }
        default:
            return state;
    }
}

export default pdfViewerReducer;