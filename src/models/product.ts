import { IPrice } from "./price";

export interface IProduct {
    id: string;
    active: boolean;
    description: string;
    metadata: { [key: string]: string };
    role: string;
    name: string;
    price: IPrice;
};