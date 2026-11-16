import axios from 'axios';

const api = axios.create({ baseURL: '/api', withCredentials: true, headers: { 'X-Requested-With': 'XMLHttpRequest' } });
export default api;
export const errMsg = (e) => e.response?.data?.message || e.message;
