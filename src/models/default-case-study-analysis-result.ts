import { ICustomCaseStudyAnalysisResult } from "./custom-case-study-analysis-result";
import { IEntireDocument } from "./entire-document";
import { JobStatus } from "./job-status";

export interface IDefaultCaseStudyAnalysisResult {
    id: string;
    content?: string;
    timeStarted: Date;
    timeFinished: Date;
    timeFinishedStr: string;
    caseIdentifier: string;
    status: JobStatus;
    failureReason?: string;
    customResults: ICustomCaseStudyAnalysisResult[];
    parsedContent: IEntireDocument | undefined;
}