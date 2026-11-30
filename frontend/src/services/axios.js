import axios from 'axios';
import {getAccessToken, setTokens, logout} from "./auth.js";

const api = axios.create({
    baseURL: `${import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'}/api/v1/`,
    headers: {'Content-Type': 'application/json'}
})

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

        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            const refresh = localStorage.getItem('refresh_token')
            if (!refresh) {
                logout();
                return Promise.reject(error);
            }

            try {
                const { data } = await axios.post(
                    `${import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'}/api/v1/refresh/`,
                    { refresh }
                );

                setTokens(data.access, refresh);
                originalRequest.headers.Authorization = `Bearer ${data.access}`;
                return api(originalRequest);
            } catch (refreshError) {
                logout()
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default api