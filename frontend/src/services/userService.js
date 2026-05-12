import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export const fetchUserSettings = async (userId) => {
  try {
    const response = await axios.get(`${API_URL}/user/${userId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching user settings:', error);
    return null;
  }
};

export const syncUserSettings = async (userId, settings) => {
  try {
    const response = await axios.post(`${API_URL}/user`, { userId, ...settings });
    return response.data;
  } catch (error) {
    console.error('Error syncing user settings:', error);
    throw error;
  }
};
