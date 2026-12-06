import axios from 'axios';
import {getAccessToken, setTokens, logout} from './auth.js';

let refreshPromise = null;

const api = axios.create({
    baseURL: `${import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'}/api/v1/`,
    headers: {'Content-Type': 'application/json'}
});

api.interceptors.request.use((config) => {
    const token = getAccessToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;
            const refresh = localStorage.getItem('refresh_token');
            if (!refresh) {
                await logout();
                window.dispatchEvent(new Event('quiz-auth-logged-out'));
                return Promise.reject(error);
            }
            try {
                if (!refreshPromise) {
                    refreshPromise = axios.post(
                        `${import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'}/api/v1/refresh/`,
                        {refresh}
                    ).finally(() => { refreshPromise = null; });
                }
                const {data} = await refreshPromise;
                setTokens(data.access, data.refresh || refresh);
                originalRequest.headers.Authorization = `Bearer ${data.access}`;
                return api(originalRequest);
            } catch (refreshError) {
                await logout();
                window.dispatchEvent(new Event('quiz-auth-logged-out'));
                return Promise.reject(refreshError);
            }
        }
        return Promise.reject(error);
    }
);

export default api;