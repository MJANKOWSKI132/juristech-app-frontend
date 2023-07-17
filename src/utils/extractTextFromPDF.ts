import * as pdfjs from 'pdfjs-dist';

pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.js`;

let extractTextFromPDF: (file: File) => void

extractTextFromPDF = async pdfFile => {
    const arrayBuffer = await pdfFile.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);

    const pdf = await pdfjs.getDocument(uint8Array).promise;
    const pageCount = pdf.numPages;

    for (let i = 1; i <= pageCount; ++i) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();

        const pageText = textContent.items
            .map(item => {
                if ('str' in item) {
                    return item.str;
                }
                return '';
            })
            .join(' ');
        console.log(pageText);
        // TODO: send text to OpenAI chatGPT API
    }
}

export default extractTextFromPDF;