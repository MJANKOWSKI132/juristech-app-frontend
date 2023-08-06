import { combineReducers } from 'redux';
import pdfViewerReducer from './pdf-viewer.reducer';
import promptsReducer from './prompts-reducer';
import caseStudyAnalysisReducer from './case-study-analysis.reducer';
import themeReducer from './theme-reducer';

const rootReducer = combineReducers({
    pdfViewer: pdfViewerReducer,
    prompts: promptsReducer,
    caseStudyAnalysis: caseStudyAnalysisReducer,
    theme: themeReducer
});

export type RootState = ReturnType<typeof rootReducer>;

export default rootReducer;