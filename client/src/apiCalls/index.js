import axios from 'axios';

export const url = "https://superchat-kcn9.onrender.com";

const baseURL = process.env.REACT_APP_API_BASE_URL || '';

export const axiosInstance = axios.create({ baseURL });

axiosInstance.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers = {
            ...config.headers,
            Authorization: `Bearer ${token}`
        };
    }
    return config;
});