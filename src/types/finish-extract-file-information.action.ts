import { ITokenInformation } from "../models/token-information";

export interface FinishExtractFileInformationAction {
    type: 'FINISH_EXTRACT_FILE_INFORMATION',
    fileInformation: Map<number, ITokenInformation>;
    fileArray: Uint8Array;
}