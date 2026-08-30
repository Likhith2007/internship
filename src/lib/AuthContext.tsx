"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';

interface User {
  id: string;
  name: string;
  email: string;
  onboarded: boolean;
  goals?: string[];
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password?: string) => Promise<void>;
  register: (email: string, name: string, password?: string) => Promise<void>;
  logout: () => void;
  completeOnboarding: (name: string, goals?: string[]) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Fetch user session on mount
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => {
        if (data.user) setUser(data.user);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, []);

  const login = async (email: string, password: string = 'password') => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    if (res.ok) {
      const data = await res.json();
      setUser(data.user);
      router.push(data.user.onboarded ? '/chat' : '/onboarding');
    } else {
      throw new Error('Login failed');
    }
  };

  const register = async (email: string, name: string, password: string = 'password') => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, name, password })
    });

    if (res.ok) {
      // Auto login after register
      await login(email, password);
    } else {
      throw new Error('Registration failed');
    }
  };

  const logout = async () => {
    await fetch('/api/auth/me', { method: 'DELETE' });
    setUser(null);
    router.push('/auth/login');
  };

  const completeOnboarding = async (name: string, goals: string[] = []) => {
    if (user) {
      const res = await fetch('/api/auth/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, onboarded: true, goals })
      });
      
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        router.push('/chat');
      }
    }
  };

  // Route protection
  useEffect(() => {
    if (isLoading) return;
    
    const isAuthRoute = pathname.startsWith('/auth');
    const isPublicRoute = pathname === '/' || isAuthRoute;

    if (!user && !isPublicRoute) {
      router.push('/auth/login');
    } else if (user && isAuthRoute) {
      router.push(user.onboarded ? '/chat' : '/onboarding');
    } else if (user && !user.onboarded && pathname !== '/onboarding') {
      router.push('/onboarding');
    }
  }, [user, isLoading, pathname, router]);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, completeOnboarding }}>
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
