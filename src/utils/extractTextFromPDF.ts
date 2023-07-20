import * as pdfjs from 'pdfjs-dist';
import { SUMMARY_WORD_SIZE } from './constants';

let extractTextFromPDF: (file: File) => Promise<string[]>;

extractTextFromPDF = async pdfFile => {
    const arrayBuffer = await pdfFile.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);

    const pdf = await pdfjs.getDocument(uint8Array).promise;
    const pageCount = pdf.numPages;

    let strRes = "";
    let res = [] as string[];

    for (let i = 1; i <= pageCount; ++i) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();

        const words = textContent.items
            .map(item => {
                if ('str' in item) {
                    return item.str;
                }
                return '';
            })
        
        for (const word of words) {
            if (word.length === 1) {
                strRes += word;
            } else {
                strRes += word;
                strRes += " ";
            }
        }
    }
    let curr = [];
    let split = strRes.split(" ");
    for (const word of split) {
        if (curr.length < SUMMARY_WORD_SIZE) {
            curr.push(word);
        } else {
            res.push(curr.join(' '));
            curr = [];
        }
    }
    if (curr.length > 0)
        res.push(curr.join(' '));
    return res;
}

export default extractTextFromPDF;