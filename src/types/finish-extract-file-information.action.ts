import { TokenInformation } from "../models/token-information";

export interface FinishExtractFileInformationAction {
    type: 'FINISH_EXTRACT_FILE_INFORMATION',
    fileInformation: Map<number, TokenInformation>;
}