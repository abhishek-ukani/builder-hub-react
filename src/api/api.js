import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach Access Token
api.interceptors.request.use(
  (config) => {
    const tokens = JSON.parse(localStorage.getItem('authTokens'));
    if (tokens?.access) {
      config.headers.Authorization = `Bearer ${tokens.access}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle Token Expiration
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If 401 and not already retrying
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const tokens = JSON.parse(localStorage.getItem('authTokens'));

      if (tokens?.refresh) {
        try {
          const response = await axios.post(`${API_BASE_URL}/auth/token/refresh/`, {
            refresh: tokens.refresh,
          });

          const newTokens = {
            ...tokens,
            access: response.data.access,
          };

          localStorage.setItem('authTokens', JSON.stringify(newTokens));
          
          // Retry original request with new token
          originalRequest.headers.Authorization = `Bearer ${newTokens.access}`;
          return api(originalRequest);
        } catch (refreshError) {
          // Refresh token expired or invalid
          localStorage.removeItem('authTokens');
          localStorage.removeItem('authUser');
          window.location.href = '/login';
          return Promise.reject(refreshError);
        }
      }
    }

    return Promise.reject(error);
  }
);

// Product API endpoints
export const fetchCategoryProducts = async () => {
  return api.get('/product/category-products/');
};

// Order API endpoints
export const createOrder = async (orderData) => {
  return api.post('/order/orders/', orderData);
};

export const fetchUserOrders = async () => {
  return api.get('/order/orders/');
};


export const fetchOrderDetails = async (orderId) => {
  return api.get(`/order/orders/${orderId}/`);
};

export default api;
