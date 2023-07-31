import { IPrompt } from "../models/prompt";
import { Actions } from "../types";

interface PromptsState {
    defaultPrompts: IPrompt[];
    customUserPrompts: IPrompt[];
}

const initialState = {
    defaultPrompts: [],
    customUserPrompts: []
} as PromptsState;

const promptsReducer = (state = initialState, action: Actions): PromptsState => {
    switch (action.type) {

        default:
            return state;
    }
}

export default promptsReducer;