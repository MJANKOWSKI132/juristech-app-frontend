import { Dispatch } from 'redux';
import { Actions } from '../types';
import { IPrompt } from '../models/prompt';
import formatDate from '../utils/format-date';
import showSnackbar from '../utils/show-snackbar';
import authorisedRequest from '../utils/authorisedRequest';

export const addCustomPrompt = (prompts: IPrompt[] | null, appId: string, prompt: string) => async (dispatch: Dispatch<Actions>) => {
    try {
        dispatch({
            type: 'ADD_CUSTOM_PROMPT_INITIATE'
        } as Actions)
        const newPrompt = {
            prompt,
            default: false,
            isolated: false,
            timeAdded: new Date(),
            order: prompts?.length || 0
        } as any;
        const { data } = await authorisedRequest({
            method: 'POST',
            url: 'https://case-study-app-7dbed.ts.r.appspot.com/addCustomPrompt',
            data: {
                appId,
                prompt,
                isolated: false,
                timeAdded: new Date(),
                order: prompts?.length || 0,
                isDefault: false
            }
        });
        const persistedNewPrompt = {
            id: data.id,
            prompt: newPrompt.prompt,
            order: prompts?.length || 0,
            timeAddedStr: formatDate(newPrompt.timeAdded)
        } as IPrompt
        dispatch({
            type: 'ADD_CUSTOM_PROMPT_SUCCESS',
            newPrompt: persistedNewPrompt
        } as Actions)
    } catch (error: any) {
        console.error(error);
        dispatch({
            type: 'ADD_CUSTOM_PROMPT_FAILURE'
        } as Actions)
        showSnackbar('An error occurred whilst adding custom prompt. Please try again later', 'error', false);
    }
}