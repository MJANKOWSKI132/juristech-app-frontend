export interface IAnalysisJobHistory {
    id: string;
    userId: string;
    result: string;
    timeFinishedStr: string;
    caseIdentifier: string;
    timeStarted: Date;
    customPromptsAnswers: string[];
    linkId: string | undefined;
}