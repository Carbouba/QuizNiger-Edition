import api from "./axios.js";
import {saveGoAnonymousa} from "./api.js";

const ACCESS_KEY = "access_token";
const REFRESH_KEY = "refresh_token";

export const setTokens = (access, refresh) => {
    localStorage.setItem(ACCESS_KEY, access);
    localStorage.setItem(REFRESH_KEY, refresh);
}

export const getAccessToken = () => localStorage.getItem(ACCESS_KEY);
export const getRefreshToken = () => localStorage.getItem(REFRESH_KEY);

export async function register({username, email, full_name, password, country}) {
    const {data} = await api.post('register/', {
        username,
        email,
        full_name,
        password,
        country,
    });
    return data;
}

export async function login(email, password) {
    const {data} = await api.post("token/", {email, password});
    setTokens(data.access, data.refresh);
    try {
        return await getCurrentUser();
    } catch (error) {
        await logout();
        throw error;
    }
}

export async function logout() {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
    saveGoAnonymousa(false)
}

export async function getCurrentUser() {
    const {data} = await api.get("me/");
    return data;
}

export async function verifyEmail(email, token) {
    const {data} = await api.post("verify-email/", {email, token});
    return data;
}

export async function resendVerificationEmail() {
    const {data} = await api.post("resend-verification/");
    return data;
}
