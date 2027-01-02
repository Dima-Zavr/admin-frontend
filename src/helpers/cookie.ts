export const setCookie = (name: string, value: string, days: number): void => {
    const date = new Date();
    date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
    document.cookie = name + "=" + value + ";" + "max-age=1209600;path=/;SameSite=Strict";
};

export const getCookie = (name: string): string | undefined => {
    const value: string = `; ${document.cookie}`;
    const parts: string[] = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(";").shift();
};

export function deleteCookie(name: string): void {
    document.cookie = `${name}=; Max-Age=0; path=/`;
}
