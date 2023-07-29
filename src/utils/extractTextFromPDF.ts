import * as pdfjs from 'pdfjs-dist';

let extractTextFromPDF: (file: File) => Promise<string>;

const punctuationSymbols = [
    ';',   // Semicolon
    ',',   // Comma
    '(',   // Left Parenthesis
    ')',   // Right Parenthesis
    '{',   // Left Curly Brace
    '}',   // Right Curly Brace
    '[',   // Left Square Bracket
    ']',   // Right Square Bracket
    '<',   // Left Angle Bracket
    '>',   // Right Angle Bracket
    '.',   // Period
    '!',   // Exclamation Mark
    '?',   // Question Mark
    ':',   // Colon
    '::',  // Double Colon
    '`',   // Backtick (Template Literals)
    '/',   // Forward Slash
    '\\',  // Backslash
    '\'',  // Apostrophe
    '\"',  // Quotation Mark
    '#'    // Hash/Pound
];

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
        for (let i = 0; i < words.length - 1; ++i) {
            if (words[i].length === 1 && words[i + 1].length === 1)
                continue;
            if (words[i] === ' ' && words[i + 1] === ' ')
                continue;
            if (words[i] === ' ' && punctuationSymbols.includes(words[i + 1]))
                continue;
            strRes += words[i].replace(/the\s+/ig, "").replace(/The\s+/ig, "");
        }
    }
    console.log(strRes);
    return strRes;
}

export default extractTextFromPDF;