import axios from 'axios';
import {getAccessToken, getRefreshToken, setTokens, logout} from "./auth.js";

const api = axios.create({
    baseURL: `${import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'}/api/v1/`,
    headers: {'Content-Type': 'application/json'}
})

let refreshPromise;

function refreshSession(refresh) {
    if (!refreshPromise) {
        refreshPromise = axios.post(
            `${import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'}/api/v1/refresh/`,
            {refresh}
        ).then(({data}) => {
            setTokens(data.access, data.refresh || refresh);
            return data;
        }).finally(() => {
            refreshPromise = null;
        });
    }

    return refreshPromise;
}

// Attacher le Token a chaque requette
api.interceptors.request.use(config => {
   const token = getAccessToken();
   if (token) {
       config.headers.Authorization = `Bearer ${token}`;
       return config;
   }
   return config;
})


api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
            originalRequest._retry = true;

            const refresh = getRefreshToken();
            if (!refresh) {
                await logout();
                return Promise.reject(error);
            }

            try {
                const data = await refreshSession(refresh);
                originalRequest.headers = originalRequest.headers || {};
                originalRequest.headers.Authorization = `Bearer ${data.access}`;
                return api(originalRequest);
            } catch (refreshError) {
                await logout();
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default api