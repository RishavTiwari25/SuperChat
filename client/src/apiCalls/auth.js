import {  url,axiosInstance } from './index';

// Always return server data on success and throw on error
export const signupUser = async (user) => {
    const response = await axiosInstance.post(`${url}/api/auth/signup`, user);
    return response.data;
};

export const loginUser = async (user) => {
    const response = await axiosInstance.post(`${url}/api/auth/login`, user);
    return response.data;
};

