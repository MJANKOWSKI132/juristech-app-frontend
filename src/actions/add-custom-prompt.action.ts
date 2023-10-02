import { Dispatch } from 'redux';
import { Actions } from '../types';
import { addDoc, collection } from 'firebase/firestore';
import { firestore, functions } from '../firebase';
import { IPrompt } from '../models/prompt';
import formatDate from '../utils/format-date';
import showSnackbar from '../utils/show-snackbar';
import { httpsCallable } from 'firebase/functions';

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
        const { data } = await httpsCallable(functions, 'addCustomPrompt')({
            appId,
            prompt,
            isolated: false,
            timeAdded: new Date(),
            order: prompts?.length || 0,
            isDefault: false
        });
        const newData = data as any;
        const persistedNewPrompt = {
            id: newData.id,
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