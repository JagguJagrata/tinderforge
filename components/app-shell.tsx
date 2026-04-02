"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Moon, Sun } from "lucide-react";
import { useApp } from "@/context/app-context";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, darkMode, setDarkMode, signOut } = useApp();

  if (loading) {
    return <div className="p-6">Loading session...</div>;
  }

  if (!user && !pathname.startsWith("/sign-")) {
    router.replace("/sign-in");
    return null;
  }

  return (
    <div className="mx-auto min-h-screen w-full max-w-5xl px-4 py-4">
      <header className="mb-6 flex items-center justify-between rounded-xl border p-3">
        <p className="font-semibold">TinderForge</p>
        <nav className="flex items-center gap-3 text-sm">
          <Link href="/discover">Discover</Link>
          <Link href="/matches">Matches</Link>
          <Link href="/profile">Profile</Link>
          <button onClick={() => setDarkMode(!darkMode)} className="rounded border px-2 py-1">
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          {user ? (
            <button onClick={() => void signOut()} className="rounded bg-slate-900 px-3 py-1 text-white">
              Logout
            </button>
          ) : null}
        </nav>
      </header>
      {children}
    </div>
  );
}
