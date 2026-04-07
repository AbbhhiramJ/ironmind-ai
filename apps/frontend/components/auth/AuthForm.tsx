"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ApiError, fetchApi } from "../../lib/api";
import { setToken } from "../../lib/auth";

interface AuthFormProps {
  mode: "login" | "register";
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isLogin = mode === "login";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const payload = await fetchApi<{ token: string } & Record<string, unknown>>(
        isLogin ? "/auth/login" : "/auth/register",
        {
          method: "POST",
          body: JSON.stringify(
            isLogin
              ? {
                  email,
                  password
                }
              : {
                  name,
                  email,
                  password
                }
          ),
          withAuth: false
        }
      );

      setToken(payload.token);
      router.push(searchParams.get("next") || "/dashboard");
    } catch (error) {
      setError(error instanceof ApiError ? error.message : "Unable to complete authentication.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="grid-pattern absolute inset-0 opacity-20" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,77,79,0.18),transparent_24%),radial-gradient(circle_at_80%_0%,rgba(255,255,255,0.1),transparent_18%)]" />
      <div className="relative flex min-h-screen items-center justify-center px-4 py-12">
        <div className="glass-card-strong w-full max-w-lg p-8 sm:p-10">
          <p className="text-xs uppercase tracking-[0.5em] text-iron-400">IronMind AI</p>
          <h1 className="mt-4 text-6xl uppercase leading-none text-zinc-50">
            {isLogin ? "Enter The Arena" : "Build Your Base"}
          </h1>
          <p className="mt-4 text-sm text-zinc-400">
            {isLogin
              ? "Log in to track recovery, performance, and training intelligence."
              : "Create your account to unlock analytics, rehab mode, and AI-guided progression."}
          </p>

          <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
            {!isLogin ? (
              <label className="block">
                <span className="mb-2 block text-xs uppercase tracking-[0.3em] text-zinc-400">Name</span>
                <input
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none transition focus:border-iron-500 focus:bg-white/10"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Alex Carter"
                  required
                />
              </label>
            ) : null}
            <label className="block">
              <span className="mb-2 block text-xs uppercase tracking-[0.3em] text-zinc-400">Email</span>
              <input
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none transition focus:border-iron-500 focus:bg-white/10"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                required
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-xs uppercase tracking-[0.3em] text-zinc-400">Password</span>
              <input
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none transition focus:border-iron-500 focus:bg-white/10"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Minimum 8 characters"
                required
              />
            </label>
            {error ? <p className="rounded-2xl border border-iron-500/30 bg-iron-500/10 px-4 py-3 text-sm text-iron-200">{error}</p> : null}
            <button
              className="w-full rounded-2xl bg-iron-500 px-4 py-3 text-sm font-medium text-white transition hover:bg-iron-400 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={loading}
              type="submit"
            >
              {loading ? "Working..." : isLogin ? "Log In" : "Create Account"}
            </button>
          </form>

          <p className="mt-6 text-sm text-zinc-400">
            {isLogin ? "New to IronMind AI?" : "Already have an account?"}{" "}
            <Link
              href={isLogin ? "/register" : "/login"}
              className="font-medium text-iron-300 transition hover:text-iron-200"
            >
              {isLogin ? "Create one" : "Log in"}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

