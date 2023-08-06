import { IPrompt } from "../models/prompt";

export interface RetrieveCustomPromptsSuccess {
    type: 'RETRIEVE_CUSTOM_PROMPTS_SUCCESS';
    customUserPrompts: IPrompt[];
}