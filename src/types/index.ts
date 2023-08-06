import { FinishExtractFileInformation } from "./finish-extract-file-information.type";
import { StartExtractFileInformation } from "./start-extract-file-information.type";
import { PageSelectionAction } from "./page-selection.type";
import { CompleteRefreshPdfViewer } from "./complete-refresh-pdf-viewer.type";
import { ContentSelected } from "./content-selected.type";
import { StartCaseStudyAnalysis } from "./start-case-study-analysis.type";
import { FinishCaseStudyAnalysis } from "./finish-case-study-analysis.type";
import { ChangeIndex } from "./change-index.type";
import { ChangeActiveStep } from "./change-active-step.type";
import { SubmitCaseStudyJobInitiate } from "./submit-case-study-job-initiate.type";
import { SubmitCaseStudyJobSucess } from "./submit-case-study-job-success.type";
import { SubmitCaseStudyJobFailure } from "./submit-case-study-job-failure.type";
import { RetrieveCustomPromptsInitiate } from "./retrieve-custom-prompts-initiate.type";
import { RetrieveCustomPromptsSuccess } from "./retrieve-custom-prompts-success.type";
import { RetrieveCustomPromptsFailure } from "./retrieve-custom-prompts-failure.type";
import { ChangeCustomPrompts } from "./change-custom-prompts.type";
import { ApplyPageSelectionToAll } from "./apply-page-selection-to-all.type";
import { ChangeTheme } from "./change-theme.type";

export type Actions = StartExtractFileInformation
    | FinishExtractFileInformation
    | PageSelectionAction
    | CompleteRefreshPdfViewer
    | ContentSelected
    | StartCaseStudyAnalysis
    | FinishCaseStudyAnalysis
    | ChangeIndex
    | ChangeActiveStep
    | SubmitCaseStudyJobInitiate
    | SubmitCaseStudyJobSucess
    | SubmitCaseStudyJobFailure
    | RetrieveCustomPromptsInitiate
    | RetrieveCustomPromptsSuccess
    | RetrieveCustomPromptsFailure
    | ChangeCustomPrompts
    | ApplyPageSelectionToAll
    | ChangeTheme;