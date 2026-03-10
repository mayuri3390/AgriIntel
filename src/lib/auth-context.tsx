import React, { createContext, useContext, useState, useCallback } from "react";

export interface FarmerProfile {
  role: "farmer";
  name: string;
  phone: string;
  location: string;
  primaryCrop: string;
}

export interface ExpertProfile {
  role: "expert";
  name: string;
  qualification: string;
  specialization: string;
  yearsExperience: number;
  availability: string;
}

export type UserProfile = FarmerProfile | ExpertProfile;

interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => boolean;
  register: (profile: UserProfile, email: string, password: string) => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(() => {
    const stored = localStorage.getItem("agrointel_user");
    return stored ? JSON.parse(stored) : null;
  });

  const login = useCallback((email: string, _password: string) => {
    const users = JSON.parse(localStorage.getItem("agrointel_users") || "{}");
    const found = users[email];
    if (found) {
      setUser(found.profile);
      localStorage.setItem("agrointel_user", JSON.stringify(found.profile));
      return true;
    }
    return false;
  }, []);

  const register = useCallback((profile: UserProfile, email: string, password: string) => {
    const users = JSON.parse(localStorage.getItem("agrointel_users") || "{}");
    if (users[email]) return false;
    users[email] = { profile, password };
    localStorage.setItem("agrointel_users", JSON.stringify(users));
    setUser(profile);
    localStorage.setItem("agrointel_user", JSON.stringify(profile));
    return true;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem("agrointel_user");
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
