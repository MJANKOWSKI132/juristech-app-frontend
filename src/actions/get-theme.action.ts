import { Dispatch } from 'redux';
import { Actions } from '../types';
import { firestore } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';

export const getTheme = (appId: string) => async (dispatch: Dispatch<Actions>) => {
    try {
        const darkModeLocalStore = localStorage.getItem('darkMode');
        if (!!darkModeLocalStore) {
            dispatch({
                type: 'CHANGE_THEME',
                darkMode: darkModeLocalStore === 'true'
            } as Actions)
            return;
        }
        const userThemeDocRef = doc(firestore, 'USERS', appId, 'PREFERENCES', 'USER_PREFERENCES');
        const userThemeSnapshot = await getDoc(userThemeDocRef);
        if (!userThemeSnapshot.exists())
            return;
        const data = userThemeSnapshot.data()!;
        const darkMode = data.darkMode as boolean;
        localStorage.setItem('darkMode', `${darkMode}`)
        dispatch({
            type: 'CHANGE_THEME',
            darkMode: data.darkMode
        } as Actions)
    } catch (error: any) {
        console.error(error);
    }
}