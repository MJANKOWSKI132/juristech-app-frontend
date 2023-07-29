import { Timestamp } from "firebase/firestore";

export interface IInAppNotification {
    id: string;
    archived: boolean;
    caseIdentifier: string;
    content: string;
    read: boolean;
    timeDispatched: Timestamp;
    userId: string;
    status: 'COMPLETED' | 'FAILED'
}