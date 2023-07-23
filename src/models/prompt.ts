import { Timestamp } from "firebase/firestore";

export interface IPrompt {
    id: string;
    prompt: string;
    order: number;
    default: boolean;
    isolated: boolean;
    timeAdded: Timestamp | Date;
    userId: string;
    timeAddedStr: string;
}