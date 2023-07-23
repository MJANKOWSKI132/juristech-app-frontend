import { Timestamp } from "firebase/firestore";

export interface IPrompt {
    id: string;
    prompt: string;
    order: number;
    timeAddedStr: string;
}