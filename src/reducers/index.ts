import { combineReducers } from 'redux';
import pdfViewerReducer from './pdf-viewer.reducer';
import promptsReducer from './prompts-reducer';
import caseStudyAnalysisReducer from './case-study-analysis.reducer';
import themeReducer from './theme-reducer';
import completedProcessReducer from './completed-processes-reducer';
import chatbotReducer from './chatbot-reducer';

const rootReducer = combineReducers({
    pdfViewer: pdfViewerReducer,
    prompts: promptsReducer,
    caseStudyAnalysis: caseStudyAnalysisReducer,
    theme: themeReducer,
    completedProcesses: completedProcessReducer,
    chatbot: chatbotReducer
});

export type RootState = ReturnType<typeof rootReducer>;

export default rootReducer;