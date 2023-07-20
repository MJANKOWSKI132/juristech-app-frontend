import { JobStatus } from "./job-status";

export interface SummaryJobExecution {
    jobId: string;
    timeStarted: Date;
    timeFinished: Date;
    failureReason?: string;
    jobExecutionCount: number;
    status: JobStatus;
}