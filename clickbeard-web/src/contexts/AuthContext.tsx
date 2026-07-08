import React, { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';

interface User {
  id: number;
  name: string;
  email: string;
  role: 'CLIENT' | 'ADMIN';
}

interface AuthContextData {
  user: User | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const storedUser = localStorage.getItem('@ClickBeard:user');
    if (storedUser) return JSON.parse(storedUser);
    return null;
  });
  const navigate = useNavigate();

  const signIn = async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    const { user } = response.data;
    
    // We only store the user info in localStorage, the tokens are in HttpOnly cookies!
    localStorage.setItem('@ClickBeard:user', JSON.stringify(user));
    setUser(user);
    
    if (user.role === 'ADMIN') {
      navigate('/admin');
    } else {
      navigate('/dashboard');
    }
  };

  const signOut = async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      localStorage.removeItem('@ClickBeard:user');
      setUser(null);
      navigate('/');
    }
  };

  return (
    <AuthContext.Provider value={{ user, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
