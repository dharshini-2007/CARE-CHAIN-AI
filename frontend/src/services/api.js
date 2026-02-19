import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const authService = {
    registerPatient: (data) => api.post('/patient/register', data),
    loginPatient: (data) => api.post('/patient/login', data),
    registerDoctor: (data) => api.post('/doctor/register', data),
    loginDoctor: (data) => api.post('/doctor/login', data),
};

export const patientService = {
    getProfile: (id) => api.get(`/patient/profile?patient_unique_id=${id}`),
    uploadReport: (formData) => api.post('/patient/upload-report', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    getHistory: (id) => api.get(`/patient/history?patient_unique_id=${id}`),
    getAccessLogs: (id) => api.get(`/patient/access-logs?patient_unique_id=${id}`),
};

export const doctorService = {
    getPatient: (data) => api.post('/doctor/get-patient', data),
    updateHistory: (data) => api.post('/doctor/update-history', data),
};

export const predictionService = {
    predictRisk: (data) => api.post('/predict-risk', data),
};

export default api;
