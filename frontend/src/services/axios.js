import axios from 'axios';
import {getAccessToken} from "./auth.js";

const api = axios.create({
    baseURL: 'http://localhost:8000/api/v1/',
    headers: {'Content-Type': 'application/json'}
})

// Attacher le Token a chaque requette
api.interceptors.request.use(config => {
   const token = getAccessToken();
   if (token) {
       config.headers.Authorization = `Bearer ${token}`;
       return config;
       return config;
   }
})

export default api