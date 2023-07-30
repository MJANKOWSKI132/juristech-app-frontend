import * as pdfjs from 'pdfjs-dist';
import { TokenInformation } from '../models/token-information';
import GPT3Tokenizer from 'gpt3-tokenizer';

let extractTextFromPDF: (fileArray: Uint8Array) => Promise<Map<number, TokenInformation>>;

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

extractTextFromPDF = async (fileArray: Uint8Array) => {
    const pdf = await pdfjs.getDocument(fileArray).promise;
    const pageCount = pdf.numPages;

    const tokenInformationMap = new Map<number, TokenInformation>();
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
        let pageText = '';
        let numWords = 0;
        for (let i = 0; i < words.length - 1; ++i) {
            if (words[i].length === 1 && words[i + 1].length === 1)
                continue;
            if (words[i] === ' ' && words[i + 1] === ' ')
                continue;
            if (words[i] === ' ' && punctuationSymbols.includes(words[i + 1]))
                continue;
            pageText += words[i];
            ++numWords;
        }
        const tokenizer = new GPT3Tokenizer({ type: 'gpt3' }); // or 'codex'
        const encoded: { bpe: number[]; text: string[] } = tokenizer.encode(pageText);
        const tokenInformation = {
            content: pageText,
            numWords,
            numTokens: encoded.text.length
        } as TokenInformation;
        tokenInformationMap.set(i, tokenInformation);
    }
    return tokenInformationMap;
}

export default extractTextFromPDF;