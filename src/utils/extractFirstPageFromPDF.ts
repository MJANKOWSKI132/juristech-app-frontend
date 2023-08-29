import * as pdfjs from 'pdfjs-dist';

let extractFirstPageFromPDF: (file: File) => Promise<string>;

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

extractFirstPageFromPDF = async (file: File) => {
    const fileArray = await file.arrayBuffer();
    const uint8Array = new Uint8Array(fileArray);
    const pdf = await pdfjs.getDocument(uint8Array).promise;

    const page = await pdf.getPage(1);
    const textContent = await page.getTextContent();

    const words = textContent.items
        .map(item => {
            if ('str' in item) {
                return item.str;
            }
            return '';
        })
    let pageText = '';
    for (let i = 0; i < words.length - 1; ++i) {
        if (words[i].length === 1 && words[i + 1].length === 1)
            continue;
        if (words[i] === ' ' && words[i + 1] === ' ')
            continue;
        if (words[i] === ' ' && punctuationSymbols.includes(words[i + 1]))
            continue;
        pageText += words[i];
    }
    return pageText;
}

export default extractFirstPageFromPDF;