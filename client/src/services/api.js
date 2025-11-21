import axios from 'axios';

const API = axios.create({
    baseURL: '/api'
});

// Add token to requests
API.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Tours
export const getTours = (params) => API.get('/tours', { params });
export const getTour = (id) => API.get(`/tours/${id}`);
export const createTour = (data) => API.post('/tours', data);
export const updateTour = (id, data) => API.put(`/tours/${id}`, data);
export const deleteTour = (id) => API.delete(`/tours/${id}`);
export const addReview = (id, data) => API.post(`/tours/${id}/reviews`, data);
export const getTourAvailability = (id, params) => API.get(`/tours/${id}/availability`, { params });
export const addTourSchedule = (id, data) => API.post(`/tours/${id}/schedule`, data);

// Bookings
export const getBookings = () => API.get('/bookings');
export const getUserBookings = (userId) => API.get(`/bookings/user/${userId}`);
export const getBooking = (id) => API.get(`/bookings/${id}`);
export const createBooking = (data) => API.post('/bookings', data);
export const updateBooking = (id, data) => API.put(`/bookings/${id}`, data);
export const deleteBooking = (id) => API.delete(`/bookings/${id}`);

// Users
export const getUsers = () => API.get('/users');
export const getUser = (id) => API.get(`/users/${id}`);
export const updateUser = (id, data) => API.put(`/users/${id}`, data);

// Reports
export const getReportOverview = (params) => API.get('/reports/overview', { params });
export const getReportBookings = (params) => API.get('/reports/bookings', { params });
export const getReportTours = () => API.get('/reports/tours');
export const getReportRevenue = (params) => API.get('/reports/revenue', { params });

export default API;
