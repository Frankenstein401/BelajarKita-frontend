import axios, { type AxiosError } from 'axios';
import type { ApiErrorResponse } from '@/types/api';

const TOKEN_KEY = 'belajarkita_access_token';

export const tokenStorage = {
  get: (): string | null => localStorage.getItem(TOKEN_KEY),
  set: (token: string): void => localStorage.setItem(TOKEN_KEY, token),
  clear: (): void => localStorage.removeItem(TOKEN_KEY),
};

export const API_BASE_URL =
  import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export const WS_BASE_URL =
  import.meta.env.VITE_WS_URL ?? API_BASE_URL;

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 5000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let onUnauthorizedCallback: (() => void) | null = null;

export function registerUnauthorizedHandler(cb: () => void) {
  onUnauthorizedCallback = cb;
}

api.interceptors.response.use(
  (res) => res,
  (error: AxiosError<ApiErrorResponse>) => {
    const status = error.response?.status;
    const reqUrl = error.config?.url ?? '';
    const isAuthAttempt =
      reqUrl.includes('/auth/login') ||
      reqUrl.includes('/auth/register') ||
      reqUrl.includes('/user/change-password') ||
      reqUrl.includes('/user/change-email');

    if (status === 401 && !isAuthAttempt && tokenStorage.get()) {
      tokenStorage.clear();
      onUnauthorizedCallback?.();
    }
    return Promise.reject(error);
  },
);

export function getErrorMessage(
  err: unknown,
  fallback = 'Terjadi kesalahan pada server',
): string {
  if (axios.isAxiosError<ApiErrorResponse>(err)) {
    const msg = err.response?.data?.message;
    if (Array.isArray(msg)) {
      return msg.join(', ');
    }
    if (typeof msg === 'string' && msg.trim().length > 0) {
      return msg;
    }
    if (err.message) {
      return err.message;
    }
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return fallback;
}
