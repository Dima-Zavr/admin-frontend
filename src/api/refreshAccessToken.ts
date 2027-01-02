import { deleteCookie, getCookie, setCookie } from "../helpers/cookie.ts";

import { BASE_URL } from "./apiConfig";

interface RefreshTokenResponse {
    access_token?: string;
    refresh_token?: string;
    message?: string;
}

export async function refreshAccessToken(): Promise<string> {
    try {
        // Получаем refresh token из cookies
        const refresh_token = getCookie("refresh_token");

        if (!refresh_token) {
            localStorage.removeItem("access_token");
            throw new Error("Refresh token отсутствует");
        }

        // Отправляем запрос на обновление токенов
        const response = await fetch(BASE_URL + "/auth/update_token/", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ refresh_token })
        });

        const data = (await response.json()) as RefreshTokenResponse;
        const { access_token, refresh_token: newRefreshToken } = data;

        // Refresh token недействителен или истёк
        if (!response.ok || !access_token || !newRefreshToken) {
            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem("access_token");
                deleteCookie("refresh_token");
            }
            throw new Error(data.message || "Не удалось обновить токены");
        }

        // Сохраняем новый access token и refresh token
        localStorage.setItem("access_token", access_token);
        setCookie("refresh_token", newRefreshToken, 14);

        // Возвращаем новый access token
        return access_token;
    } catch (error) {
        console.error("Ошибка при обновлении токена: ", error);
        throw error;
    }
}

// За сколько времени до истечения токена обновлять его
const TOKEN_REFRESH_THRESHOLD = 60 * 1000;

/**
 * Получение срока действия JWT
 */
export function getTokenExpiration(token: string): number | null {
    try {
        const payload: string | undefined = token.split(".")[1];

        if (!payload) {
            return null;
        }

        const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");

        const decoded = JSON.parse(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="))) as {
            exp?: number;
        };

        return decoded.exp ? decoded.exp * 1000 : null;
    } catch {
        return null;
    }
}

/**
 * Проверка и предварительное обновление access-токена
 */
export async function getValidAccessToken(token: string | null = null): Promise<string | null> {
    const accessToken = localStorage.getItem("access_token") || token;

    if (!accessToken) {
        return null;
    }

    const expirationTime = getTokenExpiration(accessToken);

    // Если токен невозможно декодировать или он скоро истечёт,
    // получаем новый
    if (!expirationTime || expirationTime - Date.now() <= TOKEN_REFRESH_THRESHOLD) {
        return await refreshAccessToken();
    }

    return accessToken;
}
