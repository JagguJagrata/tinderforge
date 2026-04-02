import { createClient } from "@insforge/sdk";

export const insforge = createClient({
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_BASE_URL!,
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY!,

  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },

  global: {
    fetch: (url, options = {}) =>
      fetch(url, {
        ...options,
        credentials: "include", // ✅ THIS IS THE FIX
      }),
  },
});