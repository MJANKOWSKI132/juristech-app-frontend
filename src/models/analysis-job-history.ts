import { ISimplePrompt } from "./job-request";

export interface IAnalysisJobHistory {
    id: string;
    userId: string;
    result: string;
    timeFinishedStr: string;
    caseIdentifier: string;
    timeStarted: Date;
    prompts: ISimplePrompt[];
    linkId: string | undefined;
    customPromptAnswers?: {
        prompt: string;
        answer: string;
    }[];
}