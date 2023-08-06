import { FinishExtractFileInformation } from "./finish-extract-file-information.type";
import { StartExtractFileInformation } from "./start-extract-file-information.type";
import { PageSelectionAction } from "./page-selection.type";
import { CompleteRefreshPdfViewer } from "./complete-refresh-pdf-viewer.type";
import { StartRetrieveDefaultPrompts } from "./start-retrieve-default-prompts.type";
import { FinishRetrieveDefaultPrompts } from "./finish-retrieve-default-prompts.type";
import { StartRetrieveCustomPrompts } from "./start-retrieve-custom-prompts";
import { FinishRetrieveCustomPrompts } from "./finish-retrieve-custom-prompts";
import { ContentSelected } from "./content-selected.type";
import { StartCaseStudyAnalysis } from "./start-case-study-analysis.type";
import { FinishCaseStudyAnalysis } from "./finish-case-study-analysis.type";
import { ChangeIndex } from "./change-index.type";
import { ChangeActiveStep } from "./change-active-step.type";
import { SubmitCaseStudyJobInitiate } from "./submit-case-study-job-initiate.type";
import { SubmitCaseStudyJobSucess } from "./submit-case-study-job-success.type";
import { SubmitCaseStudyJobFailure } from "./submit-case-study-job-failure.type";

export type Actions = StartExtractFileInformation
    | FinishExtractFileInformation
    | PageSelectionAction
    | CompleteRefreshPdfViewer
    | StartRetrieveDefaultPrompts
    | FinishRetrieveDefaultPrompts
    | StartRetrieveCustomPrompts
    | FinishRetrieveCustomPrompts
    | ContentSelected
    | StartCaseStudyAnalysis
    | FinishCaseStudyAnalysis
    | ChangeIndex
    | ChangeActiveStep
    | SubmitCaseStudyJobInitiate
    | SubmitCaseStudyJobSucess
    | SubmitCaseStudyJobFailure;