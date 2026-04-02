import { insforge } from "@/lib/insforge";

export async function signUp(email: string, password: string, name: string) {
  return insforge.auth.signUp({
    email,
    password,
    name,
    
  });
}

export async function signIn(email: string, password: string) {
  return insforge.auth.signInWithPassword({ email, password });
}

export async function signInWithGoogle() {
  return insforge.auth.signInWithOAuth({
    provider: "google",
    redirectTo: `${window.location.origin}/discover`,
  });
}

// ✅ STEP 2: UPDATED FUNCTION (THIS IS THE ONLY CHANGE)
export async function verifyOtp(code: string, email: string) {
  return insforge.auth.verifyEmail({
    email: email,
    otp: code,
  });
}