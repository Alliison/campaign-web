import {Api} from '@/services/api.ts';
import {User} from '@/types/user.type.ts';
import {Indication} from '@/types/indication.type.ts';
import {BaseService} from '@/services/baseService.ts';

class PromotionService extends BaseService {

    async checkEligible(document: string): Promise<User> {
        const response = await Api.get(`user/${document}/check-eligible`);
        if (!response.ok) throw new Error(`${response.status}`);
        return response.json();
    }

    async addIndication(data: Indication, userId: string): Promise<User> {
        const res = await Api.post(`user/${userId}/indicate`, data);
        return super.handleResponse<User>(res);
    }

    async selfIndicate(data: Indication): Promise<User> {
        const res = await Api.post(`user/self-indicate`, data);
        return super.handleResponse<User>(res);
    }

    async getIndications(userId: string): Promise<User[]> {
        const response = await Api.get(`user/${userId}/indications`);
        if (!response.ok) throw new Error(`${response.status}`);
        return response.json();
    }


}

export const promotionService = new PromotionService();