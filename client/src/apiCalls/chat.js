import { axiosInstance , url  } from "./index";

export const getAllChats = async () => {
    try {
        // Leading slash ensures CRA proxy forwards to backend
        const response = await axiosInstance.get(`${url}/api/chat/get-all-chats`);
        return response.data;
    } catch (error) {
        console.error('Error fetching chats:', error);
        throw error;
    }
};

export const createNewChat = async (members) => {
    try {
        const response = await axiosInstance.post(`${url}/api/chat/create-new-chat`, { members });
        return response.data;
    } catch (error) {
        console.error('Error creating new chat:', error);
        throw error;
    }
};

export const clearUnreadMessages = async (chatId) => {
    try {
        const response = await axiosInstance.post(`${url}/api/chat/clear-unread-messages`, { chatId });
        return response.data;
    } catch (error) {
        console.error('Error clearing unread messages:', error);
        throw error;
    }
};