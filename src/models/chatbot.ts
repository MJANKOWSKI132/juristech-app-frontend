export interface IChatbot {
    id: string;
    name: string;
    timeCreated: Date;
    type: 'ADMIN_CREATED' | 'USER_CREATED';
}