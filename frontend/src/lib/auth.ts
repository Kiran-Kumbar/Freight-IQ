/**
 * FreightIQ Auth Library
 * Client-side functions for authentication: login, logout, getCurrentUser.
 * Token is stored in a cookie so Next.js middleware can read it server-side.
 */

import { UserRole } from './constants';

// ── Types ─────────────────────────────────────────────────────

export interface AuthUser {
  _id:      string;
  name:     string;
  email:    string;
  role:     UserRole;
  phone:    string;
  isActive: boolean;
}

export interface AuthResponse {
  token: string;
  user:  AuthUser;
}

// ── Constants ─────────────────────────────────────────────────

const API_URL    = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3002';
const COOKIE_KEY = 'fiq_token';
const COOKIE_TTL = 7 * 24 * 60 * 60;          // 7 days in seconds

// ── Cookie helpers ────────────────────────────────────────────

function setTokenCookie(token: string): void {
  if (typeof document === 'undefined') return;
  document.cookie = [
    `${COOKIE_KEY}=${token}`,
    `path=/`,
    `max-age=${COOKIE_TTL}`,
    `SameSite=Strict`,
    process.env.NODE_ENV === 'production' ? 'Secure' : '',
  ]
    .filter(Boolean)
    .join('; ');
}

function clearTokenCookie(): void {
  if (typeof document === 'undefined') return;
  document.cookie = `${COOKIE_KEY}=; path=/; max-age=0; SameSite=Strict`;
}

export function getTokenFromCookie(): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${COOKIE_KEY}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

// ── API call helper ───────────────────────────────────────────

async function apiFetch<T>(
  path:    string,
  options: RequestInit = {},
): Promise<T> {
  const token = getTokenFromCookie();

  const res = await fetch(`${API_URL}/api/v1${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...((options.headers as Record<string, string>) ?? {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const message: string =
      (data as { message?: string | string[] }).message instanceof Array
        ? ((data as { message: string[] }).message).join('; ')
        : ((data as { message?: string }).message) ?? 'Something went wrong';
    throw new Error(message);
  }

  return data as T;
}

// ── Auth functions ────────────────────────────────────────────

/**
 * Login with email + password.
 * On success, stores JWT in cookie and returns the user.
 */
export async function login(email: string, password: string): Promise<AuthResponse> {
  const data = await apiFetch<AuthResponse>('/auth/login', {
    method: 'POST',
    body:   JSON.stringify({ email, password }),
  });

  setTokenCookie(data.token);
  return data;
}

/**
 * Register a new account.
 * On success, stores JWT in cookie and returns the user.
 */
export async function register(payload: {
  name:     string;
  email:    string;
  password: string;
  role?:    UserRole;
  phone?:   string;
}): Promise<AuthResponse> {
  const data = await apiFetch<AuthResponse>('/auth/register', {
    method: 'POST',
    body:   JSON.stringify(payload),
  });

  setTokenCookie(data.token);
  return data;
}

/**
 * Fetch the currently authenticated user from the backend.
 * Returns null if the token is missing or invalid.
 */
export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    return await apiFetch<AuthUser>('/auth/me');
  } catch {
    return null;
  }
}

/**
 * Clear the auth cookie and redirect to login.
 */
export function logout(redirectTo = '/login'): void {
  clearTokenCookie();
  if (typeof window !== 'undefined') {
    window.location.href = redirectTo;
  }
}

/**
 * Decode the JWT payload without verification (for client-side role checks).
 * Trust the backend for actual validation.
 */
export function decodeToken(token: string): { sub: string; email: string; role: UserRole; exp: number } | null {
  try {
    const [, payload] = token.split('.');
    const decoded = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    return decoded;
  } catch {
    return null;
  }
}

/**
 * Returns true if the token in the cookie is not expired.
 */
export function isTokenValid(): boolean {
  const token = getTokenFromCookie();
  if (!token) return false;
  const payload = decodeToken(token);
  if (!payload) return false;
  return payload.exp * 1000 > Date.now();
}
