import { Dispatch } from 'redux';
import { Actions } from '../types';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { firestore } from '../firebase';

export const changeTheme = (darkMode: boolean, appId: string) => async (dispatch: Dispatch<Actions>) => {
    try {
        dispatch({
            type: 'CHANGE_THEME',
            darkMode
        } as Actions)
        localStorage.setItem('darkMode', `${darkMode}`)
        const userThemeDocRef = doc(firestore, 'USERS', appId, 'PREFERENCES', 'USER_PREFERENCES');
        const userThemeSnapshot = await getDoc(userThemeDocRef);
        if (userThemeSnapshot.exists()) {
            await updateDoc(userThemeDocRef, { darkMode })
        } else {
            await setDoc(userThemeDocRef, { darkMode });
        }
    } catch (error: any) {
        console.error(error);
    }
}