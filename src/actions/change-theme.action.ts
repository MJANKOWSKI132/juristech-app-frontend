import { Dispatch } from 'redux';
import { Actions } from '../types';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { firestore } from '../firebase';

export const changeTheme = (darkMode: boolean, userId: string) => async (dispatch: Dispatch<Actions>) => {
    try {
        dispatch({
            type: 'CHANGE_THEME',
            darkMode
        } as Actions)
        localStorage.setItem('darkMode', `${darkMode}`)
        const userThemeDocRef = doc(firestore, 'USER_THEME', userId);
        const userThemeSnapshot = await getDoc(userThemeDocRef);
        if (userThemeSnapshot.exists() || userThemeSnapshot.metadata.fromCache) {
            await updateDoc(userThemeDocRef, { userId, darkMode })
        } else {
            await setDoc(userThemeDocRef, { userId, darkMode });
        }
    } catch (error: any) {
        console.error(error);
    }
}