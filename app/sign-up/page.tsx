"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { signUp } from "@/services/auth-service";
import { useApp } from "@/context/app-context";

const signUpSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email"),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(100, "Password is too long"),
});

type SignUpValues = z.infer<typeof signUpSchema>;

export default function SignUpPage() {
  const router = useRouter();
  const { notify } = useApp();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    mode: "onBlur",
  });

  async function onSubmit(values: SignUpValues) {
    const { data, error } = await signUp(
      values.email,
      values.password,
      values.name
    );

    if (error) {
      notify(error.message, "error");
      return;
    }

    // ✅ THIS IS THE IMPORTANT FIX
    notify("Verification email sent. Check your inbox.");
    localStorage.setItem("verify_email", values.email);

    // 👉 send user to verify page (NOT sign-in)
    router.push("/verify-code");
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-4 px-4">
      <h1 className="text-2xl font-semibold">Create account</h1>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-3 rounded-xl border p-4"
      >
        <div>
          <input
            className="w-full rounded border p-2"
            placeholder="Name"
            {...register("name")}
          />
          {errors.name && (
            <p className="mt-1 text-xs text-red-500">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <input
            className="w-full rounded border p-2"
            placeholder="Email"
            type="email"
            {...register("email")}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-red-500">
              {errors.email.message}
            </p>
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
            <p className="mt-1 text-xs text-red-500">
              {errors.password.message}
            </p>
          )}
        </div>

        <button
          disabled={isSubmitting}
          className="w-full rounded bg-pink-600 p-2 text-white disabled:opacity-60"
        >
          {isSubmitting ? "Loading..." : "Create account"}
        </button>
      </form>

      <p className="text-sm">
        Already have one?{" "}
        <Link href="/sign-in" className="text-pink-600">
          Sign in
        </Link>
      </p>
    </main>
  );
}