import axios from 'axios';

export class ApiRequestError extends Error {
  status?: number;
  details?: string[];

  constructor(message: string, status?: number, details?: string[]) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.details = details;
  }
}

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = window.sessionStorage.getItem('edusphere_token');
    if (token && !config.url?.startsWith('/auth/')) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status: number | undefined = error.response?.status;
    if (
      typeof window !== 'undefined' &&
      status === 401 &&
      window.sessionStorage.getItem('edusphere_token') &&
      !error.config?.url?.startsWith('/auth/')
    ) {
      window.sessionStorage.removeItem('edusphere_token');
      window.sessionStorage.removeItem('edusphere_user');
      window.location.assign('/login');
    }
    const rawMessage = error.response?.data?.message;
    const details = Array.isArray(rawMessage) ? rawMessage.map(String) : undefined;
    const message = Array.isArray(rawMessage)
      ? rawMessage.join(', ')
      : rawMessage || error.message || 'Request failed.';
    return Promise.reject(new ApiRequestError(message, status, details));
  },
);

export async function getData<T>(url: string, params?: object): Promise<T> {
  const response = await api.get<{ data: T }>(url, { params });
  return response.data.data;
}
