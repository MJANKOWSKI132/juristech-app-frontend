import { JobStatus } from "./job-status";

export interface SummaryJobExecution {
    jobId: string;
    timeStarted: Date;
    timeFinished: Date;
    status: JobStatus;
    failureReason?: string;
}