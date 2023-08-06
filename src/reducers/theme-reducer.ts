import { Actions } from "../types";

interface ThemeState {
    darkMode: boolean;
}

const initialState = {
    darkMode: true
} as ThemeState;

const themeReducer = (state = initialState, action: Actions): ThemeState => {
    switch (action.type) {
        case 'CHANGE_THEME': {
            return {
                ...state,
                darkMode: action.darkMode
            }
        }
        default:
            return state;
    }
}

export default themeReducer;