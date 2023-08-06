import { act } from "@testing-library/react";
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
                customUserPrompts: action.customUserPrompts
            }
        }
        case 'CHANGE_CUSTOM_PROMPTS': {
            return {
                ...state,
                customUserPrompts: [...action.newCustomPrompts]
            }
        }
        default:
            return state;
    }
}

export default promptsReducer;