import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';
import { User, ModuleKey } from '@/types';
import { api } from '@/lib/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  loginWithCode: (code: string) => Promise<boolean>;
  logout: () => void;
  hasPermission: (module: ModuleKey, action?: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const STORAGE_KEY = 'churrascaria_token';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(STORAGE_KEY));

  const setSession = useCallback((newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem(STORAGE_KEY, newToken);
  }, []);

  const login = useCallback(async (username: string, password: string): Promise<boolean> => {
    try {
      const res = await api.login(username, password);
      setSession(res.access_token, res.user);
      return true;
    } catch (err) {
      return false;
    }
  }, [setSession]);

  const loginWithCode = useCallback(async (code: string): Promise<boolean> => {
    try {
      const res = await api.loginWithCode(code);
      setSession(res.access_token, res.user);
      return true;
    } catch (err) {
      return false;
    }
  }, [setSession]);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const hasPermission = useCallback(
    (module: ModuleKey, action?: string): boolean => {
      if (!user) return false;
      if (user.role === 'admin') return true;

      const modulePermission = user.permissions.find((p) => p.module === module);
      if (!modulePermission) return false;

      if (action) {
        return modulePermission.actions.includes(action as any);
      }
      return modulePermission.actions.length > 0;
    },
    [user]
  );

  // tenta recuperar sessão existente
  useEffect(() => {
    const bootstrap = async () => {
      if (!token) return;
      try {
        const me = await api.me(token);
        setUser(me as User);
      } catch (err) {
        logout();
      }
    };
    bootstrap();
  }, [token, logout]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user && !!token,
        login,
        loginWithCode,
        logout,
        hasPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
