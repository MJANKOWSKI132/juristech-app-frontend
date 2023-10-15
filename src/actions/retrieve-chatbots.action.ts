import { Dispatch } from 'redux';
import { Actions } from '../types';
import showSnackbar from '../utils/show-snackbar';     
import authorisedRequest from '../utils/authorisedRequest';

export const retrieveChatbots = () => async (dispatch: Dispatch<Actions>) => {
    dispatch({
        type: 'RETRIEVE_CHATBOT_INITIATE'
    } as Actions)
    try {
        const { data: chatbots } = await authorisedRequest({
            method: 'GET',
            url: 'https://case-study-app-7dbed.ts.r.appspot.com/chatbot/list',
        })
        dispatch({
            type: 'RETRIEVE_CHATBOTS_SUCCESS',
            chatbots
        } as Actions)
    } catch (error: any) {
        console.error(error);
        dispatch({
            type: 'RETRIEVE_CHATBOTS_FAILURE'
        } as Actions);
        showSnackbar("An error occurred whilst retrieving the chatbots available. Please try again later", 'error', false, 5000);
    }
}