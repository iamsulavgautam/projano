import axios from 'axios';
import Cookies from 'js-cookie';

const TOKEN_COOKIE = 'projano_token';

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = Cookies.get(TOKEN_COOKIE);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      Cookies.remove(TOKEN_COOKIE);
      window.location.href = '/admin/login';
    }
    return Promise.reject(err);
  },
);

export function setToken(token: string) {
  Cookies.set(TOKEN_COOKIE, token, { expires: 7, sameSite: 'strict' });
}

export function clearToken() {
  Cookies.remove(TOKEN_COOKIE);
}

export function getToken() {
  return Cookies.get(TOKEN_COOKIE);
}
