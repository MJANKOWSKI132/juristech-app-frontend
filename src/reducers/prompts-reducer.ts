import { IPrompt } from "../models/prompt";
import { Actions } from "../types";

interface PromptsState {
    customUserPrompts: IPrompt[] | null;
}

const initialState = {
    customUserPrompts: null
} as PromptsState;

const promptsReducer = (state = initialState, action: Actions): PromptsState => {
    switch (action.type) {
        case 'RETRIEVE_CUSTOM_PROMPTS_SUCCESS': {
            return {
                ...state,
                customUserPrompts: action.customUserPrompts?.length > 0 ? [...action.customUserPrompts] : null
            }
        }
        case 'CHANGE_CUSTOM_PROMPTS': {
            return {
                ...state,
                customUserPrompts: action.newCustomPrompts.length > 0 ? [...action.newCustomPrompts] : null
            }
        }
        default:
            return state;
    }
}

export default promptsReducer;