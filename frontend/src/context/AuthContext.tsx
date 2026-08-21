'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '@/types';
import { api } from '@/services/api';

interface AuthContextType {
  currentUser: User | null;
  users: User[];
  loading: boolean;
  switchUser: (userId: number) => Promise<void>;
  refreshUsers: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  currentUser: null,
  users: [],
  loading: true,
  switchUser: async () => {},
  refreshUsers: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const loadData = async () => {
    try {
      setLoading(true);
      const userList = await api.getUsers();
      setUsers(userList);

      const me = await api.getCurrentUser();
      setCurrentUser(me);
      if (me) {
        api.setUserContext(me.id, me.role);
      }
    } catch (err) {
      console.error('Error loading users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const switchUser = async (userId: number) => {
    try {
      const switched = await api.switchUser(userId);
      setCurrentUser(switched);
      api.setUserContext(switched.id, switched.role);
    } catch (err) {
      console.error('Error switching user:', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        users,
        loading,
        switchUser,
        refreshUsers: loadData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
