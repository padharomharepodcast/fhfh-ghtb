'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { onAuthStateChange, getUserById, type FirebaseUser } from '@/lib/database';
import type { User } from '@/lib/types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data: { subscription } } = onAuthStateChange(async (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser && firebaseUser.id) {
        try {
          let appUser = await getUserById(firebaseUser.id);
          if (!appUser) {
            // Create user profile in database if it doesn't exist
            const name = firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User';
            const result = await import('@/lib/database').then(db => db.createUser({
              id: firebaseUser.id,
              name: name,
              email: firebaseUser.email || '',
              reputation: 0,
              badges: [],
              role: 'user',
            }));
            
            if ('id' in result) {
              // Successfully created, fetch the user
              appUser = await getUserById(firebaseUser.id);
            }
          }
          
          if (appUser) {
            setUser(appUser);
          } else {
            // Fallback: create temporary user object
            setUser({
              id: firebaseUser.id,
              name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
              avatarUrl: `https://picsum.photos/seed/${firebaseUser.id}/200/200`,
              email: firebaseUser.email || '',
              reputation: 0,
              badges: [],
            } as User);
          }
        } catch (error) {
          console.error("Error handling user authentication:", error);
          // Fallback user object
          setUser({
            id: firebaseUser.id,
            name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
            avatarUrl: `https://picsum.photos/seed/${firebaseUser.id}/200/200`,
            email: firebaseUser.email || '',
            reputation: 0,
            badges: [],
          } as User);
        }
      } else {
        // User is signed out
        setUser(null);
      }
      setLoading(false);
    });

    // Cleanup subscription on unmount
    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading }}>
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