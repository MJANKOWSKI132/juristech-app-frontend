import { FinishExtractFileInformation } from "./finish-extract-file-information.type";
import { StartExtractFileInformation } from "./start-extract-file-information.type";
import { PageSelectionAction } from "./page-selection.type";
import { RefreshPdfViewerAction } from "./refresh-pdf-viewer.type";
import { CompleteRefreshPdfViewer } from "./complete-refresh-pdf-viewer.type";

export type Actions = StartExtractFileInformation
    | FinishExtractFileInformation
    | PageSelectionAction
    | RefreshPdfViewerAction
    | CompleteRefreshPdfViewer;