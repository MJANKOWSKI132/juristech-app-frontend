import { Dispatch } from 'redux';
import { Actions } from '../types';
import { addDoc, collection } from 'firebase/firestore';
import { firestore } from '../firebase';
import { IPrompt } from '../models/prompt';
import formatDate from '../utils/format-date';
import showSnackbar from '../utils/show-snackbar';

export const addCustomPrompt = (prompts: IPrompt[] | null, userId: string, prompt: string) => async (dispatch: Dispatch<Actions>) => {
    try {
        dispatch({
            type: 'ADD_CUSTOM_PROMPT_INITIATE'
        } as Actions)
        const newPrompt = {
            prompt,
            default: false,
            isolated: false,
            timeAdded: new Date(),
            userId,
            order: prompts?.length || 0
        } as any;
        const docRef = await addDoc(collection(firestore, 'PROMPTS'), newPrompt);
        const persistedNewPrompt = {
            id: docRef.id,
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