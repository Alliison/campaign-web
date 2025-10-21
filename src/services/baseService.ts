export class BaseService {
    async handleResponse<T>(res: Response): Promise<T> {
        const ct = res.headers.get('content-type') || '';
        let body: any = null;

        try {
            body = ct.includes('application/json') ? await res.json() : await res.text();
        } catch {
            body = null;
        }

        if (!res.ok) {
            const msg =
                (typeof body === 'object' && body?.detail) ||
                (typeof body === 'object' && body?.message) ||
                (typeof body === 'string' && body) ||
                `Erro ${res.status}`;

            throw new ApiError(String(msg), res.status, body);
        }

        return body as T;
    }
}

class ApiError extends Error {
    status: number;
    payload: unknown;
    constructor(message: string, status: number, payload: unknown) {
        super(message);
        this.status = status;
        this.payload = payload;
    }
}