import { Dispatch } from 'redux';
import { Actions } from '../types';
import showSnackbar from '../utils/show-snackbar';     
import authorisedRequest from '../utils/authorisedRequest';
import { IUserChatBot } from '../models/user-chatbot';
import { User } from 'firebase/auth';
import getAppID from '../utils/get-app-id';

export const retrieveUserChatbots = (user: User, loadingVal: boolean) => async (dispatch: Dispatch<Actions>) => {
    dispatch({
        type: 'RETRIEVE_USERS_CHATBOTS_INITIATE',
        loading: loadingVal
    } as Actions)
    try {
        const appId = await getAppID(user);
        const { data } = await authorisedRequest({
            method: 'POST',
            url: 'https://case-study-app-7dbed.ts.r.appspot.com/user/chatbot/list',
            data: {
                appId
            }
        });
        const chatbots = [] as IUserChatBot[];
        for (const chatbotDocData of data) {
            const chatbot = {
                ...chatbotDocData,
                timeCreated: new Date(chatbotDocData.timeCreated),
                timeCreationEnded: new Date(chatbotDocData.timeCreationEnded),
                timeCreationStarted: new Date(chatbotDocData.timeCreationStarted),
                timeLastModified: new Date(chatbotDocData.timeLastModified)
            } as IUserChatBot;
            if (!!chatbotDocData.calibrationMessage)
                chatbot.calibrationMessage = chatbotDocData.calibrationMessage;
            if (!!chatbotDocData.usage) {
                chatbot.usage = chatbotDocData.usage.map((usage: any) => {
                    return {
                        ...usage,
                        timeCreated: new Date(usage.timeCreated),
                        timeLastModified: new Date(usage.timeLastModified)
                    }
                })
            }
            chatbots.push(chatbot);
        }
        console.log(chatbots);
        dispatch({
            type: "RETRIEVE_USERS_CHATBOTS_SUCCESS",
            chatbots
        } as Actions)
    } catch (error: any) {
        console.error(error);
        dispatch({
            type: 'RETRIEVE_USERS_CHATBOTS_FAILURE'
        } as Actions);
        showSnackbar("An error occurred whilst retrieving all of the created chatbots. Please try again later", 'error', false, 5000);
    }
}