import api from './axios';

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

export const medicineAPI = {
  search: (params) => api.get('/medicines', { params }),
  getById: (id) => api.get(`/medicines/${id}`),
  getCategories: () => api.get('/medicines/categories'),
};

export const pharmacyAPI = {
  getNearby: (params) => api.get('/pharmacies/nearby', { params }),
  getById: (id) => api.get(`/pharmacies/${id}`),
  getAll: (params) => api.get('/pharmacies', { params }),
  getMy: () => api.get('/pharmacies/my'),
  create: (data) => api.post('/pharmacies', data),
  update: (id, data) => api.put(`/pharmacies/${id}`, data),
};

export const inventoryAPI = {
  getAll: () => api.get('/inventory'),
  getDashboard: () => api.get('/inventory/dashboard'),
  upsert: (data) => api.post('/inventory', data),
  update: (medicineId, data) => api.put(`/inventory/${medicineId}`, data),
  delete: (medicineId) => api.delete(`/inventory/${medicineId}`),
  setAvailability: (medicineId, available) => api.patch(`/inventory/${medicineId}/availability`, { available }),
  markOutOfStock: (medicineId) => api.patch(`/inventory/${medicineId}/out-of-stock`),
  bulkUpload: (formData) => api.post('/inventory/bulk-upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
};

export const feedbackAPI = {
  submit: (data) => api.post('/feedback', data),
  submitRating: (data) => api.post('/feedback/rating', data),
  getForPharmacy: (id) => api.get(`/feedback/pharmacy/${id}`),
};

export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getUsers: (params) => api.get('/admin/users', { params }),
  manageUser: (id, data) => api.patch(`/admin/users/${id}`, data),
  approvePharmacy: (id, data) => api.patch(`/admin/pharmacies/${id}/approve`, data),
  addMedicine: (data) => api.post('/admin/medicines', data),
  getOutdated: () => api.get('/admin/outdated-inventory'),
};
