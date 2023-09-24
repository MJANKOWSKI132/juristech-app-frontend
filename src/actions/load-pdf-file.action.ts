import { Dispatch } from 'redux';
import { Actions } from '../types';
import extractTextFromPDF from '../utils/extractTextFromPDF';

export const loadPdfFile = (file: File) => async (dispatch: Dispatch<Actions>) => {
    try {
        dispatch({
            type: 'START_EXTRACT_FILE_INFORMATION'
        })
        const arrayBuffer = await file.arrayBuffer();
        const fileArray = new Uint8Array(arrayBuffer);
        const fileInformation = await extractTextFromPDF(file, true);
        dispatch({
            type: 'FINISH_EXTRACT_FILE_INFORMATION',
            fileArray,
            fileInformation
        })
    } catch (error) {
        console.error(error); // TODO: show snackbar via redux
    }
}