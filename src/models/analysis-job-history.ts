import { JobStatus } from "./job-status";

export interface IAnalysisJobHistory {
    id: string;
    userId: string;
    result: string;
    timeStarted: Date;
    timeFinished: Date;
    failureReason: string;
    status: JobStatus;
    caseIdentifier: string;
    summaryChunks: string[];
}