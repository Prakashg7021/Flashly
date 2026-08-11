import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const authApi = axios.create({
  baseURL: `${API_BASE_URL}/api/auth`,
  headers: { 'Content-Type': 'application/json' },
});

authApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('flashly_access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface AuthUser {
  id: number;
  email: string;
  full_name?: string | null;
  is_verified: boolean;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    access_token?: string;
    token_type?: string;
    user?: AuthUser;
  };
}

export async function signup(payload: { email: string; password: string; full_name?: string }) {
  const response = await authApi.post<AuthResponse>('/signup', payload);
  return response.data;
}

export async function login(payload: { email: string; password: string }) {
  const response = await authApi.post<AuthResponse>('/login', payload);
  return response.data;
}

export async function getCurrentUser() {
  const response = await authApi.get<AuthResponse>('/me');
  return response.data;
}

export async function verifyEmail(token: string) {
  const response = await authApi.post<AuthResponse>('/verify-email', { token });
  return response.data;
}

export async function resendVerification(email: string) {
  const response = await authApi.post<AuthResponse>('/resend-verification', { email });
  return response.data;
}

export function persistAuthToken(token: string) {
  localStorage.setItem('flashly_access_token', token);
}

export function clearAuthToken() {
  localStorage.removeItem('flashly_access_token');
}

export function isAuthenticated() {
  return Boolean(localStorage.getItem('flashly_access_token'));
}

export interface AuthUser {
  id: number;
  email: string;
  full_name?: string | null;
  bio?: string | null;
  preferred_categories?: string[];
  is_verified: boolean;
  created_at?: string;
}

export async function updateProfile(payload: {
  full_name?: string;
  bio?: string;
  preferred_categories?: string[];
}) {
  const response = await authApi.patch<AuthResponse>('/me', payload);
  return response.data;
}