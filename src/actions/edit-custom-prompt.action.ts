import { Dispatch } from 'redux';
import { Actions } from '../types';
import { doc, updateDoc } from 'firebase/firestore';
import { firestore } from '../firebase';
import showSnackbar from '../utils/show-snackbar';

export const editCustomPrompt = (promptId: string, newPromptStr: string, appId: string) => async (dispatch: Dispatch<Actions>) => {
    try {
        dispatch({
            type: 'EDIT_CUSTOM_PROMPT_INITIATE'
          } as Actions)
          const promptDocRef = doc(firestore, 'USERS', appId, 'PROMPTS', promptId);
          await updateDoc(promptDocRef, {
              prompt: newPromptStr
          })
  
          dispatch({
            type: 'EDIT_CUSTOM_PROMPT_SUCCESS',
            promptId,
            newPromptStr
          } as Actions)
          showSnackbar("Successfully edited custom prompt", 'success', false);
    } catch (error: any) {
        console.error(error);
        dispatch({
            type: 'EDIT_CUSTOM_PROMPT_FAILURE'
        } as Actions)
        showSnackbar('An error occurred whilst editing the custom prompt. Please try again later', 'error', false);
    }
}