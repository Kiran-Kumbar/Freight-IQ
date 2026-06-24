'use client';

import {
  createContext, useContext, useEffect, useReducer, useCallback,
  type ReactNode,
} from 'react';
import {
  login as authLogin,
  logout as authLogout,
  getCurrentUser,
  isTokenValid,
  type AuthUser,
} from '@/lib/auth';
import { UserRole } from '@/lib/constants';

// ── Types ─────────────────────────────────────────────────────

interface AuthState {
  user:      AuthUser | null;
  isLoading: boolean;
  isReady:   boolean;           // true once initial auth check is done
}

type AuthAction =
  | { type: 'SET_LOADING' }
  | { type: 'SET_USER'; payload: AuthUser | null }
  | { type: 'CLEAR_USER' };

interface AuthContextValue extends AuthState {
  login:       (email: string, password: string) => Promise<void>;
  logout:      () => void;
  refreshUser: () => Promise<void>;
  isAdmin:     boolean;
  isDriver:    boolean;
  hasRole:     (role: UserRole | UserRole[]) => boolean;
}

// ── Reducer ───────────────────────────────────────────────────

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: true };
    case 'SET_USER':
      return { user: action.payload, isLoading: false, isReady: true };
    case 'CLEAR_USER':
      return { user: null,           isLoading: false, isReady: true };
    default:
      return state;
  }
}

const initialState: AuthState = { user: null, isLoading: true, isReady: false };

// ── Context ───────────────────────────────────────────────────

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// ── Provider ──────────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // ── Bootstrap — check existing session on mount ────────────
  const bootstrapAuth = useCallback(async () => {
    dispatch({ type: 'SET_LOADING' });

    if (!isTokenValid()) {
      dispatch({ type: 'CLEAR_USER' });
      return;
    }

    const user = await getCurrentUser();
    dispatch({ type: 'SET_USER', payload: user });
  }, []);

  useEffect(() => {
    void bootstrapAuth();
  }, [bootstrapAuth]);

  // ── Login ──────────────────────────────────────────────────
  const login = useCallback(async (email: string, password: string) => {
    dispatch({ type: 'SET_LOADING' });
    const { user } = await authLogin(email, password);   // throws on error
    dispatch({ type: 'SET_USER', payload: user });
  }, []);

  // ── Logout ─────────────────────────────────────────────────
  const logout = useCallback(() => {
    dispatch({ type: 'CLEAR_USER' });
    authLogout('/login');
  }, []);

  // ── Refresh ────────────────────────────────────────────────
  const refreshUser = useCallback(async () => {
    const user = await getCurrentUser();
    dispatch({ type: 'SET_USER', payload: user });
  }, []);

  // ── Role helpers ───────────────────────────────────────────
  const isAdmin  = state.user?.role === UserRole.ADMIN || state.user?.role === 'SUPER_ADMIN' as UserRole;
  const isDriver = state.user?.role === UserRole.DRIVER;

  const hasRole = useCallback(
    (role: UserRole | UserRole[]) => {
      if (!state.user) return false;
      const roles = Array.isArray(role) ? role : [role];
      return roles.includes(state.user.role);
    },
    [state.user],
  );

  const value: AuthContextValue = {
    ...state,
    login,
    logout,
    refreshUser,
    isAdmin,
    isDriver,
    hasRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// ── Hook ──────────────────────────────────────────────────────

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>. Did you wrap your app?');
  }
  return ctx;
}

// ── Re-export type ────────────────────────────────────────────
export type { AuthUser };
