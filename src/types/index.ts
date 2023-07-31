import { FinishExtractFileInformationAction } from "./finish-extract-file-information.action";
import { StartExtractFileInformationAction } from "./start-extract-file-information.action";
import { PageSelectionAction } from "./page-selection-action";
import { RefreshPdfViewerAction } from "./refresh-pdf-viewer.action";

export type Actions = StartExtractFileInformationAction 
    | FinishExtractFileInformationAction
    | PageSelectionAction
    | RefreshPdfViewerAction;