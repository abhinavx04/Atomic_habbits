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
import { auth } from "@/lib/firebase/config";
import { getUserProfile, createUserProfile } from "@/lib/firebase/firestore";
import type { UserProfile } from "@/types";

type AuthState = "loading" | "authenticated" | "unauthenticated";

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  state: AuthState;
  refreshProfile: () => Promise<void>;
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

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);

        let userProfile = await getUserProfile(firebaseUser.uid);

        if (!userProfile) {
          await createUserProfile(firebaseUser.uid, {
            displayName: firebaseUser.displayName ?? "Explorer",
            email: firebaseUser.email ?? "",
            photoURL: firebaseUser.photoURL,
          });
          userProfile = await getUserProfile(firebaseUser.uid);
        }

        setProfile(userProfile);
        setState("authenticated");
      } else {
        setUser(null);
        setProfile(null);
        setState("unauthenticated");
      }
    });

    return unsubscribe;
  }, []);

  const value = useMemo(
    () => ({ user, profile, state, refreshProfile }),
    [user, profile, state, refreshProfile],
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
