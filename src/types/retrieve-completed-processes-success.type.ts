export interface RetrieveCompletedProcessesSuccess {
    type: 'RETRIEVE_COMPLETED_PROCESSES_SUCCESS',
    caseStudyAnalysis: number;
    pdfChat: number;
    pdfChatMessage: number;
    plusUser: boolean;
    plusExpiryDate?: Date;
}