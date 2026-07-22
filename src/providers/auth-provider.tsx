"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from "react";
import type { ReactNode } from "react";
import type { User } from "firebase/auth";
import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "@/lib/firebase/config";
import { getUserProfile, createUserProfile } from "@/lib/firebase/firestore";
import type { UserProfile } from "@/types";

type AuthState = "loading" | "authenticated" | "unauthenticated";

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  state: AuthState;
  refreshProfile: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [state, setState] = useState<AuthState>("loading");

  const refreshProfile = useCallback(async () => {
    if (!user) return;
    const p = await getUserProfile(user.uid);
    setProfile(p);
  }, [user]);

  const logout = useCallback(async () => {
    await auth.signOut();
  }, []);

  useEffect(() => {
    let unsubscribeProfile: () => void;
    
    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      
      if (currentUser) {
        // Ensure profile exists
        let userProfile = await getUserProfile(currentUser.uid);
        if (!userProfile) {
          await createUserProfile(currentUser.uid, {
            displayName: currentUser.displayName ?? "Explorer",
            email: currentUser.email ?? "",
            photoURL: currentUser.photoURL,
          });
        }

        // Subscribe to user profile in real-time
        const userRef = doc(db, 'users', currentUser.uid);
        unsubscribeProfile = onSnapshot(userRef, (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data() as UserProfile;
            setProfile(data);
          } else {
            setProfile(null);
          }
          setState("authenticated");
        });
      } else {
        setUser(null);
        setProfile(null);
        setState("unauthenticated");
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeProfile) unsubscribeProfile();
    };
  }, []);

  const value = useMemo(
    () => ({ user, profile, state, refreshProfile, logout }),
    [user, profile, state, refreshProfile, logout],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
