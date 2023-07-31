import { combineReducers } from 'redux';
import pdfViewerReducer from './pdf-viewer.reducer';
import promptsReducer from './prompts-reducer';

const rootReducer = combineReducers({
    pdfViewer: pdfViewerReducer,
    prompts: promptsReducer
});

export type RootState = ReturnType<typeof rootReducer>;

export default rootReducer;