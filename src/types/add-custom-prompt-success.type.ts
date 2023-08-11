import { IPrompt } from "../models/prompt";

export interface AddCustomPromptSuccess {
    type: 'ADD_CUSTOM_PROMPT_SUCCESS',
    newPrompt: IPrompt;
}