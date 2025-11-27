import { useState, useEffect, useCallback } from 'react';
import { api, AuthUser } from '@/lib/api';

interface AuthState {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
  });

  const checkAuth = useCallback(async () => {
    try {
      const { user } = await api.auth.me();
      setState({ user, isLoading: false, isAuthenticated: true });
      return true;
    } catch {
      setState({ user: null, isLoading: false, isAuthenticated: false });
      return false;
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = async (username: string, password: string) => {
    const { user } = await api.auth.login(username, password);
    setState({ user, isLoading: false, isAuthenticated: true });
  };

  const register = async (username: string, password: string) => {
    const { user } = await api.auth.register(username, password);
    setState({ user, isLoading: false, isAuthenticated: true });
  };

  const logout = async () => {
    await api.auth.logout();
    setState({ user: null, isLoading: false, isAuthenticated: false });
  };

  return {
    ...state,
    login,
    register,
    logout,
    checkAuth,
  };
}
