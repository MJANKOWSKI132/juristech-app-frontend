import { combineReducers } from 'redux';
import pdfViewerReducer from './pdf-viewer.reducer';

const rootReducer = combineReducers({
    pdfViewer: pdfViewerReducer
});

export type RootState = ReturnType<typeof rootReducer>;

export default rootReducer;