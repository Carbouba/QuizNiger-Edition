import api from "./axios.js";

const ACCESS_KEY = "access_token";
const REFRESH_KEY = "refresh_token";

export const setTokens = (access, refresh) => {
    localStorage.setItem(ACCESS_KEY, access);
    localStorage.setItem(REFRESH_KEY, refresh);
}

export const getAccessToken = () => localStorage.getItem(ACCESS_KEY);
export const getRefreshToken = () => localStorage.getItem(REFRESH_KEY);

export async function register(username, full_name){
    const {data} = await api.post('register/', username, full_name);
    return data;
}

export async function login(username, password) {
    const {data} = await api.post("token/", {username, password});
    setTokens(data.access, data.refresh);
}

export async function logout() {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
}

export async function getCurrentUser() {
    const {data} = await api.get("me/");
    return data;
}
