import { JobStatus } from "./job-status";

export interface SummaryJob {
    timeCreated: Date;
    content: string;
    result: string | null;
    status: JobStatus;
    numberOfParts: number;
}