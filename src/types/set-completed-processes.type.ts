export interface SetCompletedProcesses {
    type: 'SET_COMPLETED_PROCESSES',
    caseStudyAnalysis?: number;
    pdfChat?: number;
    pdfChatMessage?: number;
    chatbots?: number;
}