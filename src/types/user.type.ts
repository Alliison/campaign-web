export interface User {
    id: string;
    isEligible: string;
    name: string;
    phone: string;
    shareCode: string;
    status: string;
    promocodeCount: number;
    indicationCount: number;
    activationCount: number;
    createdAt: Date;
}