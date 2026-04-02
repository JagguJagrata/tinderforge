"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn, signInWithGoogle } from "@/services/auth-service";
import { useApp } from "@/context/app-context";

const signInSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type SignInValues = z.infer<typeof signInSchema>;

export default function SignInPage() {
  const router = useRouter();
  const { refreshUser, notify } = useApp();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    mode: "onBlur",
  });

  async function onSubmit(values: SignInValues) {
    const { error } = await signIn(values.email, values.password);

    if (error) {
      // ✅ THIS IS THE ONLY REAL FIX
      if (error.message.toLowerCase().includes("verify")) {
        notify("Enter the verification code sent to your email");
        router.push("/verify-code");
        return;
      }

      notify(error.message, "error");
      return;
    }

    await refreshUser();
    router.push("/discover");
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-4 px-4">
      <h1 className="text-2xl font-semibold">Sign in</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 rounded-xl border p-4">
        <div>
          <input
            className="w-full rounded border p-2"
            placeholder="Email"
            type="email"
            {...register("email")}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>
          )}
        </div>

        <div>
          <input
            className="w-full rounded border p-2"
            placeholder="Password"
            type="password"
            {...register("password")}
          />
          {errors.password && (
            <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>
          )}
        </div>

        <button
          disabled={isSubmitting}
          className="w-full rounded bg-pink-600 p-2 text-white disabled:opacity-60"
        >
          {isSubmitting ? "Loading..." : "Sign in"}
        </button>
      </form>

      <button onClick={() => void signInWithGoogle()} className="rounded border p-2">
        Continue with Google
      </button>

      <p className="text-sm">
        No account?{" "}
        <Link href="/sign-up" className="text-pink-600">
          Sign up
        </Link>
      </p>
    </main>
  );
}