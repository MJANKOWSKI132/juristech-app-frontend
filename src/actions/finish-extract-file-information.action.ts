import { ITokenInformation } from "../models/token-information";
import { Actions } from "../types";

const finishExtractFileInformationAction = (fileInformation: Map<number, ITokenInformation>, fileArray: Uint8Array) => ({
    type: 'FINISH_EXTRACT_FILE_INFORMATION',
    fileInformation,
    fileArray
} as Actions);

export default finishExtractFileInformationAction;