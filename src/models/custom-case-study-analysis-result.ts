import { IEntireDocument } from "./entire-document";
import { JobStatus } from "./job-status";

export interface ICustomCaseStudyAnalysisResult {
    id: string;
    content?: string;
    prompt: string;
    timeStarted: Date;
    timeFinished: Date;
    timeFinishedStr: string;
    status: JobStatus;
    failureReason?: string;
    parsedContent?: IEntireDocument;
}