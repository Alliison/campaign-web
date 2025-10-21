import {Config} from "@/config.ts";

export class Api {
    static get headers() {
        const token = localStorage.getItem('auth_token');

        if (token) {
            return {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                Authorization: `Bearer ${localStorage.getItem('auth_token')}`
            };
        }

        return {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        }
    }

    //

    static async get(route: string) {
        return await fetch(`${Config.API_BASE_URL}${route}`, {
            method: 'GET',
            headers: this.headers,
        })
    }

    static async post(route: string, body?) {
        return await fetch(`${Config.API_BASE_URL}${route}`, {
            method: 'POST',
            headers: this.headers,
            body: JSON.stringify(body),
        })
    }

    static async put(route: string, body) {
        const response = await fetch(`${Config.API_BASE_URL}${route}`, {
            method: 'PUT',
            headers: this.headers,
            body: JSON.stringify(body)
        })

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Erro no login');
        }

        return response
    }

    static async delete(route: string) {
        const response = await fetch(`${Config.API_BASE_URL}${route}`, {
            method: 'DELETE',
            headers: this.headers,
        })

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Erro no login');
        }

        return response
    }

    // static async delete()
}