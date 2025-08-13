import axios from 'axios';

const api = axios.create({
  baseURL: '/api/',            // for Nginx and Vite
  withCredentials: true
});

// Request interceptor to attach access token from cookies if available
api.interceptors.request.use(config => {
  const access = document.cookie.split('; ').find(row => row.startsWith('access='));
  if (access) {
    const accessToken = access.split('=')[1];
    config.headers['Authorization'] = `Bearer ${accessToken}`;
  }
  return config;
});

let isRefreshing = false;
let subscribers = [];
let refreshAttempts = 0;
const MAX_REFRESH_ATTEMPTS = 3; // maximum refresh attempts

function onAccessTokenFetched(newAccessToken) {
  subscribers.forEach(callback => callback(newAccessToken));
  subscribers = [];
}

function addSubscriber(callback) {
  subscribers.push(callback);
}


api.interceptors.response.use(
  response => {
    if (response.status === 200) {
      refreshAttempts = 0;
    }
    return response;
  },
  async error => {
    const { config, response } = error;

    if (!response) {
      // Network or CORS error
      return Promise.reject(error);
    }

    if (response.status === 401 && !config._retry) {
      config._retry = true;

      // limit refresh attempts
      if (refreshAttempts >= MAX_REFRESH_ATTEMPTS) {
        console.log(`Max refresh attempts (${MAX_REFRESH_ATTEMPTS}) reached, forcing logout`);

        // cleaning cookies
        document.cookie = 'access=; Max-Age=0; path=/';
        document.cookie = 'refresh=; Max-Age=0; path=/';

        if (!window.location.pathname.includes('/login')) {
          window.location.href = '/login';
        }

        return Promise.reject(error);
      }

      if (!isRefreshing) {
        isRefreshing = true;
        refreshAttempts++;

        console.log(`Refresh attempt ${refreshAttempts}/${MAX_REFRESH_ATTEMPTS}`);

        try {
          // refresh cookie
          await axios.post('/api/token/refresh/', {}, { withCredentials: true });
          console.log('Token refreshed successfully');

          const accessCookie = document.cookie.split('; ').find(row => row.startsWith('access='));
          const newAccess = accessCookie ? accessCookie.split('=')[1] : null;

          onAccessTokenFetched(newAccess);

        } catch (err) {
          console.log('Refresh failed:', err.response?.status);
          isRefreshing = false;

          // Refresh failed, force logout
          document.cookie = 'access=; Max-Age=0; path=/';
          document.cookie = 'refresh=; Max-Age=0; path=/';

          if (!window.location.pathname.includes('/login')) {
            window.location.href = '/login';
          }

          return Promise.reject(error);
        } finally {
          isRefreshing = false;
        }
      }

      // Wait for refresh token to be resolved
      return new Promise(resolve => {
        addSubscriber(newAccessToken => {
          if (newAccessToken) {
            config.headers['Authorization'] = `Bearer ${newAccessToken}`;
          }
          resolve(axios(config));
        });
      });
    }

    return Promise.reject(error);
  }
);

export default api;

