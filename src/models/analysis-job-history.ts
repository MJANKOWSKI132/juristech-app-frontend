import { JobStatus } from "./job-status";

export interface IAnalysisJobHistory {
    id: string;
    userId: string;
    result: string;
    timeFinishedStr: string;
    caseIdentifier: string;
    timeStarted: Date;
}