import { IPrompt } from "../models/prompt";

export interface ChangeCustomPrompts {
    type: 'CHANGE_CUSTOM_PROMPTS',
    newCustomPrompts: IPrompt[];
}