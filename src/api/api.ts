import { BASE_URL } from "./apiConfig.ts";
import { parseParams } from "./parseParams.ts";
import { getValidAccessToken, refreshAccessToken } from "./refreshAccessToken.ts";

type ApiParams = Record<string, unknown>;

/**
 * Общая функция отправки запросов
 */
async function request(
    path: string | URL,
    options: RequestInit = {},
    token: string | null = null
): Promise<unknown> {
    let accessToken = await getValidAccessToken(token);

    const sendRequest = async (currentToken: string | null) => {
        const headers = new Headers(options.headers);

        if (currentToken) {
            headers.set("Authorization", `Bearer ${currentToken}`);
        }

        return fetch(path, {
            ...options,
            headers
        });
    };

    let response = await sendRequest(accessToken);

    // Если получили 401, обновляем токен и повторяем запрос
    if (response.status === 401 && accessToken) {
        accessToken = await refreshAccessToken();

        response = await sendRequest(accessToken);
    }

    return await response.json();
}

export const api = {
    get: async function (
        path: string,
        params: ApiParams = {},
        token: string | null = null
    ): Promise<unknown> {
        try {
            const newUrl = new URL(BASE_URL + path);
            const fullUrl = parseParams(newUrl, params);

            return await request(
                fullUrl,
                {
                    method: "GET",
                    headers: { "Content-Type": "application/json" }
                },
                token
            );
        } catch (error) {
            console.error("Fetch error:", error);
            throw error;
        }
    },

    post: async function (
        path: string,
        element: unknown = {},
        token: string | null = null
    ): Promise<unknown> {
        try {
            const isFormData = element instanceof FormData;

            return await request(
                this.createUrl(path),
                {
                    method: "POST",
                    headers: isFormData ? {} : { "Content-Type": "application/json" },
                    body: isFormData ? element : JSON.stringify(element)
                },
                token
            );
        } catch (error) {
            console.error("Fetch error:", error);
            throw error;
        }
    },

    put: async function (
        path: string,
        element: unknown = {},
        token: string | null = null
    ): Promise<unknown> {
        try {
            const isFormData = element instanceof FormData;

            return await request(
                this.createUrl(path),
                {
                    method: "PUT",
                    headers: isFormData ? {} : { "Content-Type": "application/json" },
                    body: isFormData ? element : JSON.stringify(element)
                },
                token
            );
        } catch (error) {
            console.error("Fetch error:", error);
            throw error;
        }
    },

    patch: async function (
        path: string,
        element: unknown = {},
        token: string | null = null
    ): Promise<unknown> {
        try {
            const isFormData = element instanceof FormData;

            return await request(
                this.createUrl(path),
                {
                    method: "PATCH",
                    headers: isFormData ? {} : { "Content-Type": "application/json" },
                    body: isFormData ? element : JSON.stringify(element)
                },
                token
            );
        } catch (error) {
            console.error("Fetch error:", error);
            throw error;
        }
    },

    delete: async function (
        path: string,
        params: ApiParams = {},
        token: string | null = null
    ): Promise<unknown> {
        try {
            return await request(
                this.createUrl(path, params),
                {
                    method: "DELETE",
                    headers: { "Content-Type": "application/json" }
                },
                token
            );
        } catch (error) {
            console.error("Fetch error:", error);
            throw error;
        }
    },

    createUrl: function (path: string, params?: ApiParams): URL {
        const urlWithParams = new URL(BASE_URL + path);

        if (params) {
            Object.keys(params).forEach((key) =>
                urlWithParams.searchParams.append(key, String(params[key]))
            );
        }

        return urlWithParams;
    },

    createHeader: function (token: string | null, isFormData = false): Record<string, string> {
        const headers: Record<string, string> = {};

        if (!isFormData) {
            headers["Content-Type"] = "application/json";
        }

        if (token) {
            headers.Authorization = `Bearer ${token}`;
        }

        return headers;
    }
};
