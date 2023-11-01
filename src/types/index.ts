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
import { EditCustomPromptInitiate } from "./edit-custom-prompt-initiate.type";
import { EditCustomPromptSuccess } from "./edit-custom-prompt-success.type";
import { EditCustomPromptFailure } from "./edit-custom-prompt-failure.type";
import { AddCustomPromptInitiate } from "./add-custom-prompt-initiate.type";
import { AddCustomPromptFailure } from "./add-custom-prompt-failure.type";
import { AddCustomPromptSuccess } from "./add-custom-prompt-success.type";
import { RetrieveCompletedProcessesInitiate } from "./retrieve-completed-processes-initiate.type";
import { RetrieveCompletedProcessesError } from "./retrieve-completed-processes-error.type";
import { RetrieveCompletedProcessesSuccess } from "./retrieve-completed-processes-success.type";
import { SetCompletedProcesses } from "./set-completed-processes.type";
import { DeleteCustomPrompt } from "./delete-custom-prompt.type";
import { RetrieveChatbotsInitiate } from "./retrieve-chatbots-initiate.type";
import { RetrieveChatbotsSuccess } from "./retrieve-chatbots-success.type";
import { RetrieveChatbotsFailure } from "./retrieve-chatbots-failure.type";
import { RetrieveUsersChatbotsInitiate } from "./retrieve-users-chatbots-initiate.type";
import { RetrieveUsersChatbotsFailure } from "./retrieve-users-chatbots-failure.type";
import { DeleteUsersChatbotSuccess } from "./delete-users-chatbot-sucess.type";
import { RetrieveUsersChatbotsSuccess } from "./retrieve-users-chatbots-sucess.type";
import { DeleteUserChatbotSuccess } from "./delete-user-chatbot-success.type";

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
    | ChangeTheme
    | EditCustomPromptInitiate
    | EditCustomPromptSuccess
    | EditCustomPromptFailure
    | AddCustomPromptInitiate
    | AddCustomPromptFailure
    | AddCustomPromptSuccess
    | RetrieveCompletedProcessesInitiate
    | RetrieveCompletedProcessesError
    | RetrieveCompletedProcessesSuccess
    | SetCompletedProcesses
    | DeleteCustomPrompt
    | RetrieveChatbotsInitiate
    | RetrieveChatbotsSuccess
    | RetrieveChatbotsFailure
    | RetrieveChatbotsFailure
    | RetrieveUsersChatbotsInitiate
    | RetrieveUsersChatbotsFailure
    | RetrieveUsersChatbotsSuccess
    | DeleteUsersChatbotSuccess
    | DeleteUserChatbotSuccess;