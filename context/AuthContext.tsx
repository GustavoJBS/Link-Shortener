// context/AuthContext.tsx
"use client"; // <--- THIS LINE IS CRUCIAL AND MUST BE AT THE VERY TOP

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User,
  Auth,
} from 'firebase/auth';
import { Firestore } from 'firebase/firestore';
import { auth, db } from '../lib/firebase'; // Import auth and db from your firebase.ts

// Define the shape of the authentication context
interface AuthContextType {
  user: User | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  db: Firestore;
  auth: Auth;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthUserProviderProps {
  children: ReactNode;
}

export function AuthUserProvider({ children }: AuthUserProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (authUser) => {
      setUser(authUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      console.error("Error signing in with Google:", error);
      if (error.code === 'auth/unauthorized-domain') {
        console.error(
          "Firebase Error: auth/unauthorized-domain. " +
          "Please add 'http://localhost:3000' and other deployment domains " +
          "to your Firebase project's authorized domains. " +
          "Go to Firebase Console -> Authentication -> Settings -> Authorized domains."
        );
      }
    }
  };

  const signOutUser = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const contextValue: AuthContextType = { user, loading, signInWithGoogle, signOutUser, db, auth };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthUserProvider');
  }
  return context;
};