// src/context/AuthContext.jsx
import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { getBloodBankByEmail } from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession]       = useState(undefined); // undefined = loading
  const [bloodBank, setBloodBank]   = useState(null);
  const [loadingBank, setLoadingBank] = useState(false);

  // Load blood bank details for the logged-in user
  async function loadBloodBank(email) {
    if (!email) { setBloodBank(null); return; }
    setLoadingBank(true);
    try {
      const bank = await getBloodBankByEmail(email);
      setBloodBank(bank);
    } catch {
      setBloodBank(null);
    } finally {
      setLoadingBank(false);
    }
  }

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ?? null);
      if (data.session?.user?.email) {
        loadBloodBank(data.session.user.email);
      }
    });

    // Listen for auth changes (login, logout, token refresh)
    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession ?? null);
      if (newSession?.user?.email) {
        loadBloodBank(newSession.user.email);
      } else {
        setBloodBank(null);
      }
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const value = {
    session,
    user:        session?.user ?? null,
    bloodBank,
    loadingBank,
    branchId:    bloodBank?.id ?? null,
    isLoading:   session === undefined,
    isLoggedIn:  !!session,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
