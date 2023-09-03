export interface ISimplePrompt {
    prompt: string;
    isolated: boolean;
}

export interface IJobRequest {
    content: string;
    caseIdentifier?: string;
    defaultCaseSummary: boolean;
    prompts: ISimplePrompt[];
    appId?: string;
}