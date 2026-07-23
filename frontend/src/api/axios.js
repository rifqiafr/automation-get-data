import axios from 'axios';

// Membuat instance axios khusus
const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
  headers: {
    'Content-Type': 'application/json',
  }
});

// Request Interceptor: Menyisipkan token secara otomatis ke setiap request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Menangani otomatis jika access_token kedaluwarsa (401)
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Jika mendapat status 401 dan request belum pernah dicoba ulang
    if (error.response && error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const currentToken = localStorage.getItem('access_token');
        
        // Melakukan request untuk merefresh token ke Laravel
        const response = await axios.post('http://127.0.0.1:8000/api/auth/refresh', {}, {
          headers: {
            'Authorization': `Bearer ${currentToken}`
          }
        });

        const newToken = response.data.access_token || response.data.data?.access_token;

        if (newToken) {
          localStorage.setItem('access_token', newToken);
          
          // Mengulang request awal yang sempat gagal dengan token baru
          originalRequest.headers['Authorization'] = `Bearer ${newToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        // Jika refresh token juga gagal/expired, hapus token dan arahkan ke login
        localStorage.removeItem('access_token');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;