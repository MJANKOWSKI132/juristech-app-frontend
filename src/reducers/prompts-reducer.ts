import { IPrompt } from "../models/prompt";
import { Actions } from "../types";

interface PromptsState {
    customUserPrompts: IPrompt[] | null;
    loading: boolean;
}

const initialState = {
    customUserPrompts: null,
    loading: false
} as PromptsState;

const promptsReducer = (state = initialState, action: Actions): PromptsState => {
    switch (action.type) {
        case 'RETRIEVE_CUSTOM_PROMPTS_SUCCESS': {
            return {
                ...state,
                customUserPrompts: action.customUserPrompts?.length > 0 ? [...action.customUserPrompts] : null,
                loading: false
            }
        }
        case 'CHANGE_CUSTOM_PROMPTS': {
            return {
                ...state,
                customUserPrompts: action.newCustomPrompts.length > 0 ? [...action.newCustomPrompts] : null
            }
        }
        case 'ADD_CUSTOM_PROMPT_INITIATE': {
            return {
                ...state,
                loading: true
            }
        }
        case 'ADD_CUSTOM_PROMPT_SUCCESS': {
            let res = {
                ...state,
                loading: false
            }
            res.customUserPrompts ||= [];
            res.customUserPrompts = [...res.customUserPrompts, action.newPrompt];
            return res;
        }
        case 'ADD_CUSTOM_PROMPT_FAILURE': {
            return {
                ...state,
                loading: false
            }
        }
        case 'EDIT_CUSTOM_PROMPT_INITIATE': {
            return {
                ...state,
                loading: true
            }
        }
        case 'EDIT_CUSTOM_PROMPT_SUCCESS': {
            let res = {
                ...state,
                loading: false
            }
            const newPrompts = [...res.customUserPrompts!];
            const matching = newPrompts.find(p => p.id === action.promptId)!;
            matching.prompt = action.newPromptStr;
            return res;
        }
        case 'EDIT_CUSTOM_PROMPT_FAILURE': {
            return {
                ...state,
                loading: false
            }
        }
        case 'RETRIEVE_CUSTOM_PROMPTS_INITIATE': {
            return {
                ...state,
                loading: true
            }
        }
        case 'RETRIEVE_CUSTOM_PROMPTS_FAILURE': {
            return {
                ...state,
                loading: false
            }
        }
        default:
            return state;
    }
}

export default promptsReducer;