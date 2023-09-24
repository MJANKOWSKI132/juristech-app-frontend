import * as pdfjs from 'pdfjs-dist';
import { ITokenInformation } from '../models/token-information';
import GPT3Tokenizer from 'gpt3-tokenizer';

let extractTextFromPDF: (file: File, withProcessing: boolean) => Promise<Map<number, ITokenInformation>>;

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

extractTextFromPDF = async (file: File, withProcessing = true) => {
    const fileArray = await file.arrayBuffer();
    const uint8Array = new Uint8Array(fileArray);
    const pdf = await pdfjs.getDocument(uint8Array).promise;
    const pageCount = pdf.numPages;

    const tokenInformationMap = new Map<number, ITokenInformation>();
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
        for (let i = 0; i < words.length - 1; ++i) {
            if (withProcessing && words[i].length === 1 && words[i + 1].length === 1)
                continue;
            if (withProcessing && words[i] === ' ' && words[i + 1] === ' ')
                continue;
            if (withProcessing && words[i] === ' ' && punctuationSymbols.includes(words[i + 1]))
                continue;
            pageText += words[i];
        }
        pageText = pageText.replaceAll('\n', '');
        const tokenizer = new GPT3Tokenizer({ type: 'gpt3' }); // or 'codex'
        const encoded: { bpe: number[]; text: string[] } = tokenizer.encode(pageText);
        const tokenInformation = {
            content: pageText,
            numWords: pageText.split(' ').length,
            numTokens: encoded.text.length
        } as ITokenInformation;
        tokenInformationMap.set(i, tokenInformation);
    }
    return tokenInformationMap;
}

export default extractTextFromPDF;