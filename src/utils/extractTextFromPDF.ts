import * as pdfjs from 'pdfjs-dist';

let extractTextFromPDF: (file: File) => Promise<string>;

extractTextFromPDF = async pdfFile => {
    const arrayBuffer = await pdfFile.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);

    const pdf = await pdfjs.getDocument(uint8Array).promise;
    const pageCount = pdf.numPages;

    let strRes = "";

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
    return strRes;
}

export default extractTextFromPDF;