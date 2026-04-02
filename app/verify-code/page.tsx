"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { verifyOtp } from "@/services/auth-service";
import { useApp } from "@/context/app-context";

export default function VerifyCodePage() {
  const [code, setCode] = useState("");
  const router = useRouter();
  const { notify, refreshUser } = useApp();

  async function handleVerify() {
    if (!code) {
      notify("Enter the verification code", "error");
      return;
    }

    // ✅ GET EMAIL FROM LOCAL STORAGE
    const email = localStorage.getItem("verify_email");

    if (!email) {
      notify("Session expired. Please sign up again.", "error");
      router.push("/sign-up");
      return;
    }

    // ✅ SEND BOTH CODE + EMAIL
    const { error } = await verifyOtp(code, email);

    if (error) {
      notify(error.message, "error");
      return;
    }

    notify("Email verified successfully");

    await refreshUser();
    router.push("/discover");
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-2xl font-semibold">Enter verification code</h1>

      <input
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="Enter code"
        className="border p-2 rounded w-64 text-center"
      />

      <button
        onClick={handleVerify}
        className="bg-pink-600 text-white px-4 py-2 rounded"
      >
        Verify
      </button>
    </main>
  );
}