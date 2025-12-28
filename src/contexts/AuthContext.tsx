import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { User, UserRole, ModuleKey } from '@/types';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  loginWithCode: (code: string) => Promise<boolean>;
  logout: () => void;
  hasPermission: (module: ModuleKey, action?: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock users for demo
const mockUsers: (User & { password: string })[] = [
  {
    id: '1',
    name: 'Administrador',
    username: 'admin',
    password: 'admin123',
    role: 'admin',
    active: true,
    shortCode: '001',
    permissions: [
      { module: 'dashboard', actions: ['view', 'create', 'edit', 'delete', 'approve'] },
      { module: 'comandas', actions: ['view', 'create', 'edit', 'delete', 'approve'] },
      { module: 'buffet', actions: ['view', 'create', 'edit', 'delete', 'approve'] },
      { module: 'garcom', actions: ['view', 'create', 'edit', 'delete', 'approve'] },
      { module: 'caixa', actions: ['view', 'create', 'edit', 'delete', 'approve'] },
      { module: 'porteiro', actions: ['view', 'create', 'edit', 'delete', 'approve'] },
      { module: 'estoque', actions: ['view', 'create', 'edit', 'delete', 'approve'] },
      { module: 'relatorios', actions: ['view', 'create', 'edit', 'delete', 'approve'] },
      { module: 'cancelamentos', actions: ['view', 'create', 'edit', 'delete', 'approve'] },
      { module: 'admin', actions: ['view', 'create', 'edit', 'delete', 'approve'] },
    ],
    createdAt: new Date(),
  },
  {
    id: '2',
    name: 'Maria Caixa',
    username: 'caixa',
    password: 'caixa123',
    role: 'caixa',
    active: true,
    shortCode: '002',
    permissions: [
      { module: 'dashboard', actions: ['view'] },
      { module: 'comandas', actions: ['view'] },
      { module: 'caixa', actions: ['view', 'create', 'edit'] },
      { module: 'relatorios', actions: ['view'] },
    ],
    createdAt: new Date(),
  },
  {
    id: '3',
    name: 'João Garçom',
    username: 'garcom',
    password: 'garcom123',
    role: 'garcom',
    active: true,
    shortCode: '003',
    permissions: [
      { module: 'dashboard', actions: ['view'] },
      { module: 'comandas', actions: ['view', 'create'] },
      { module: 'garcom', actions: ['view', 'create'] },
    ],
    createdAt: new Date(),
  },
  {
    id: '4',
    name: 'Pedro Balança',
    username: 'funcionario',
    password: 'func123',
    role: 'funcionario',
    active: true,
    shortCode: '004',
    permissions: [
      { module: 'dashboard', actions: ['view'] },
      { module: 'buffet', actions: ['view', 'create'] },
      { module: 'porteiro', actions: ['view'] },
      { module: 'estoque', actions: ['view', 'create'] },
    ],
    createdAt: new Date(),
  },
];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const login = useCallback(async (username: string, password: string): Promise<boolean> => {
    const foundUser = mockUsers.find(
      (u) => u.username === username && u.password === password && u.active
    );
    
    if (foundUser) {
      const { password: _, ...userWithoutPassword } = foundUser;
      setUser(userWithoutPassword);
      return true;
    }
    return false;
  }, []);

  const loginWithCode = useCallback(async (code: string): Promise<boolean> => {
    const foundUser = mockUsers.find((u) => u.shortCode === code && u.active);
    
    if (foundUser) {
      const { password: _, ...userWithoutPassword } = foundUser;
      setUser(userWithoutPassword);
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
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

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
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
