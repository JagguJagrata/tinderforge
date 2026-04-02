"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { insforge } from "@/lib/insforge";
import type { AppUser } from "@/lib/types";

type Toast = { id: number; message: string; type: "success" | "error" };

type AppContextValue = {
  user: AppUser | null;
  loading: boolean;
  darkMode: boolean;
  setDarkMode: (enabled: boolean) => void;
  refreshUser: () => Promise<void>;
  signOut: () => Promise<void>;
  notify: (message: string, type?: Toast["type"]) => void;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkModeState] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const notify = useCallback((message: string, type: Toast["type"] = "success") => {
    const id = Date.now();
    setToasts((old) => [...old, { id, message, type }]);
    setTimeout(() => {
      setToasts((old) => old.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  const setDarkMode = useCallback((enabled: boolean) => {
    setDarkModeState(enabled);
    localStorage.setItem("theme", enabled ? "dark" : "light");
    document.documentElement.classList.toggle("dark", enabled);
  }, []);

  const refreshUser = useCallback(async () => {
    const { data, error } = await insforge.auth.getCurrentUser();
    if (error) {
      setUser(null);
    } else {
      setUser((data?.user as AppUser | null) ?? null);
    }
    setLoading(false);
  }, []);

  const signOut = useCallback(async () => {
    const { error } = await insforge.auth.signOut();
    if (error) {
      notify(error.message, "error");
      return;
    }
    setUser(null);
    notify("Logged out");
  }, [notify]);

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    const enabled = saved ? saved === "dark" : false;
    setDarkMode(enabled);
    void refreshUser();
  }, [refreshUser, setDarkMode]);

  const value = useMemo(
    () => ({ user, loading, darkMode, setDarkMode, refreshUser, signOut, notify }),
    [darkMode, loading, notify, refreshUser, setDarkMode, signOut, user],
  );

  return (
    <AppContext.Provider value={value}>
      {children}
      <div className="fixed right-4 top-4 z-[100] flex flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`rounded-md px-3 py-2 text-sm shadow ${
              toast.type === "error"
                ? "bg-red-500 text-white"
                : "bg-emerald-500 text-white"
            }`}
          >
            {toast.message}
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}
