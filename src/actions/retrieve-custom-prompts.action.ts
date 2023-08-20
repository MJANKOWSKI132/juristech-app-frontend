import { Dispatch } from 'redux';
import { Actions } from '../types';
import { firestore } from '../firebase';
import { Timestamp, collection, getDocs, orderBy, query, where } from 'firebase/firestore';
import { User } from 'firebase/auth';
import formatDate from '../utils/format-date';
import { IPrompt } from '../models/prompt';
import showSnackbar from '../utils/show-snackbar';     

export const retrieveCustomPrompts = (user: User) => async (dispatch: Dispatch<Actions>) => {
    dispatch({
        type: 'RETRIEVE_CUSTOM_PROMPTS_INITIATE'
    } as Actions)
    try {
        console.log('retrieveCustomPrompts user: ', user);
        const q = query(
            collection(firestore, 'PROMPTS'),
            where('userId', '==', user.displayName),
            orderBy('order', 'asc')
        )
        const querySnapshot = await getDocs(q);
        const parsedLoadedPrompts = querySnapshot.docs.map(doc => {
            const data = doc.data();
            const date = (data.timeAdded as Timestamp).toDate();
            return {
                id: doc.id,
                timeAddedStr: formatDate(date),
                prompt: data.prompt,
                order: data.order,
            } as IPrompt;
        });
        dispatch({
            type: 'RETRIEVE_CUSTOM_PROMPTS_SUCCESS',
            customUserPrompts: parsedLoadedPrompts
        } as Actions)
    } catch (error: any) {
        console.error(error);
        dispatch({
            type: 'RETRIEVE_CUSTOM_PROMPTS_FAILURE'
        } as Actions);
        showSnackbar("An error occurred whilst retrieving your custom prompts. Please try again later", 'error', false, 5000);
    }
}