import axios from 'axios';

// Get base URL from env if available (e.g. deployed to Vercel), else use localhost
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

export const fetchDeviceBrandData = () => api.get('/dashboard/device-brand').then(res => res.data.data);
export const fetchDeviceModelData = () => api.get('/dashboard/device-model').then(res => res.data.data);
export const fetchAppStateData = () => api.get('/dashboard/app-state').then(res => res.data.data);
export const fetchLocationData = () => api.get('/dashboard/location-trend').then(res => res.data.data);
export const fetchTimeDistributionData = () => api.get('/dashboard/time-distribution').then(res => res.data.data);
export const fetchSpeedDistributionData = () => api.get('/dashboard/speed-distribution').then(res => res.data.data);

export const askAiQuestion = (question) => api.post('/ask', { question }).then(res => res.data);

export default api;
