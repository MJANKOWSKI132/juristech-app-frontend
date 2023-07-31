import { Dispatch } from 'redux';
import { Actions } from '../types';
import extractTextFromPDF from '../utils/extractTextFromPDF';
import finishExtractFileInformationAction from '../actions/finish-extract-file-information.action';
import startExtractFileInformation from '../actions/start-extract-file-information.action';

export const loadPdfFile = (file: File) => async (dispatch: Dispatch<Actions>) => {
    try {
        dispatch(startExtractFileInformation());
        const arrayBuffer = await file.arrayBuffer();
        const fileArray = new Uint8Array(arrayBuffer);
        const fileInformation = await extractTextFromPDF(file);
        dispatch(finishExtractFileInformationAction(fileInformation, fileArray));
    } catch (error) {
        console.error(error); // TODO: show snackbar via redux
    }
}