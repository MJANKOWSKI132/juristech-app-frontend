export interface IChat {
    id: string;
    title: string;
    fileUrl: string;
    sourceId: string;
    timeCreated: Date;
    timeLastModified: Date;
    messages?: string[];
    userStart: boolean;
}