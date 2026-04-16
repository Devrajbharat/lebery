import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL: API_URL });

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
  getAllStudents: () => api.get('/auth/students'),
};

// Book API
export const bookAPI = {
  getBooks: (params) => api.get('/books', { params }),
  getPopularBooks: () => api.get('/books/popular'),
  getRecentBooks: () => api.get('/books/recent'),
  getBookById: (id) => api.get(`/books/${id}`),
  createBook: (data) => api.post('/books', data),
  updateBook: (id, data) => api.put(`/books/${id}`, data),
  deleteBook: (id) => api.delete(`/books/${id}`),
  importSampleBooks: (limit = 100) => api.post('/books/import-samples', { limit }),
};

// Category API
export const categoryAPI = {
  getCategories: () => api.get('/categories'),
  createCategory: (data) => api.post('/categories', data),
  updateCategory: (id, data) => api.put(`/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/categories/${id}`),
};

// Request API
export const requestAPI = {
  createIssueRequest: (data) => api.post('/requests/issue', data),
  createReturnRequest: (data) => api.post('/requests/return', data),
  createReservation: (data) => api.post('/requests/reservation', data),
  getStudentRequests: () => api.get('/requests/my-requests'),
  getAllRequests: (params) => api.get('/requests', { params }),
  approveIssueRequest: (requestId) => api.patch(`/requests/${requestId}/approve`),
  rejectIssueRequest: (requestId, data) =>
    api.patch(`/requests/${requestId}/reject`, data),
  confirmReturn: (issuedBookId) =>
    api.patch(`/requests/${issuedBookId}/confirm-return`),
  studentReturnBook: (issuedBookId) =>
    api.patch(`/requests/${issuedBookId}/student-return`),
};

// Notification API
export const notificationAPI = {
  getNotifications: (params) => api.get('/notifications', { params }),
  markAsRead: (notificationId) => api.patch(`/notifications/${notificationId}/read`),
  markAllAsRead: () => api.patch('/notifications/read-all'),
};

// Fine API
export const fineAPI = {
  getStudentFines: () => api.get('/fines/my-fines'),
  getAllFines: (params) => api.get('/fines', { params }),
  updateFine: (fineId, data) => api.patch(`/fines/${fineId}`, data),
  markFinePaid: (fineId) => api.patch(`/fines/${fineId}/paid`),
};

// Dashboard API
export const dashboardAPI = {
  getStudentDashboard: () => api.get('/dashboard/student'),
  getBorrowHistory: (params) => api.get('/dashboard/student/borrow-history', { params }),
  getTeacherDashboard: () => api.get('/dashboard/teacher'),
  getOverdueReport: (params) => api.get('/dashboard/teacher/overdue-report', { params }),
  getIssuedBooksReport: (params) =>
    api.get('/dashboard/teacher/issued-books-report', { params }),
};

export default api;
