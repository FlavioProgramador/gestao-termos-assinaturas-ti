'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '@/types';
import { api } from '@/services/api';

import { usePathname, useRouter } from 'next/navigation';

interface AuthContextType {
  currentUser: User | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  login: (email: string, pass: string) => Promise<User>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  currentUser: null,
  loading: true,
  refreshUser: async () => {},
  login: async () => { throw new Error('Not implemented') },
  logout: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const router = useRouter();
  const pathname = usePathname();

  const loadData = async () => {
    try {
      setLoading(true);
      const me = await api.getCurrentUser();
      setCurrentUser(me);
      if (me) {
        api.setUserContext(me.id, me.role);
      }
    } catch (err) {
      console.error('Error loading current user:', err);
      setCurrentUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!loading) {
      const isPublicRoute = pathname.startsWith('/login') || pathname.startsWith('/sign/');
      if (!currentUser && !isPublicRoute) {
        router.push('/login');
      } else if (currentUser && pathname === '/login') {
        router.push('/');
      }
    }
  }, [loading, currentUser, pathname, router]);

  const handleLogin = async (email: string, pass: string) => {
    const user = await api.login(email, pass);
    setCurrentUser(user);
    return user;
  };

  const handleLogout = async () => {
    await api.logout();
    setCurrentUser(null);
    router.push('/login');
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        loading,
        refreshUser: loadData,
        login: handleLogin,
        logout: handleLogout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
