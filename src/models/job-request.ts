export interface IJobRequest {
    content: string;
    prompts: {
        question: string;
        isolated: boolean;
        default: boolean;
    }[];
}