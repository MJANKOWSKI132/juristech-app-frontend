import { combineReducers } from 'redux';
import pdfViewerReducer from './pdf-viewer.reducer';
import promptsReducer from './prompts-reducer';
import caseStudyAnalysisReducer from './case-study-analysis.reducer';

const rootReducer = combineReducers({
    pdfViewer: pdfViewerReducer,
    prompts: promptsReducer,
    caseStudyAnalysis: caseStudyAnalysisReducer
});

export type RootState = ReturnType<typeof rootReducer>;

export default rootReducer;