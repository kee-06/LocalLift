
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { createClient } from "../../../lib/supabase/client";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  async function handleSignup(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setIsError(false);

    try {
      const supabase = createClient();

      const { error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        setIsError(true);
        setMessage(error.message);
      } else {
        setMessage(
          "Account created! Check your email for a confirmation link. After confirming, log in to continue."
        );
      }
    } catch {
      setIsError(true);
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-[#f4efe5] lg:grid-cols-[1fr_1fr]">
      {/* Brand panel */}
      <section className="relative hidden overflow-hidden bg-[#102d25] p-12 text-[#f4efe5] lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-28 -top-28 h-96 w-96 rounded-full border border-white/10" />
        <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full border border-white/10" />
        <div className="absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-[#b87548]/10 blur-3xl" />

        <Link href="/shop" className="relative z-10 text-2xl font-bold">
          Local<span className="text-[#d69a6c]">Lift.</span>
        </Link>

        <div className="relative z-10 max-w-lg">
          <span className="mb-5 block text-xs font-bold uppercase tracking-[0.25em] text-[#d69a6c]">
            Be part of something local
          </span>

          <h1 className="text-5xl font-semibold leading-[1.15] tracking-tight text-[#f4efe5]">
            Your community.
            <br />
            Your <span className="text-[#d69a6c]">marketplace.</span>
          </h1>

          <p className="mt-6 max-w-md text-base leading-8 text-[#c0cec3]">
            Join LocalLift to discover neighbourhood finds, connect with
            independent businesses, and support the people around you.
          </p>

          <div className="mt-10 flex items-center gap-3">
            <div className="h-px w-12 bg-[#b87548]" />
            <span className="text-xs uppercase tracking-[0.2em] text-[#a6b8ac]">
              Discover · Connect · Support
            </span>
          </div>
        </div>

        <p className="relative z-10 text-xs text-[#91a599]">
          LocalLift — Made for local communities.
        </p>
      </section>

      {/* Signup form */}
      <section className="flex min-h-screen items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <Link
            href="/shop"
            className="mb-12 inline-flex items-center gap-2 text-sm font-medium text-[#777c75] transition hover:text-[#173d32] lg:hidden"
          >
            <span>←</span> Back to marketplace
          </Link>

          <div className="mb-9">
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#b87548]">
              Get started
            </span>

            <h2 className="mt-3 text-4xl font-semibold tracking-tight text-[#173d32]">
              Create account.
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#777c75]">
              One account brings you closer to your local marketplace.
            </p>
          </div>

          <form onSubmit={handleSignup} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-[#242925]"
              >
                Email address
              </label>

              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#ded6c9] bg-[#fffdf9] px-4 py-3.5 text-sm text-[#242925] outline-none transition placeholder:text-[#aaa69d] focus:border-[#b87548] focus:ring-4 focus:ring-[#b87548]/10"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-[#242925]"
              >
                Create password
              </label>

              <input
                id="password"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-xl border border-[#ded6c9] bg-[#fffdf9] px-4 py-3.5 text-sm text-[#242925] outline-none transition placeholder:text-[#aaa69d] focus:border-[#b87548] focus:ring-4 focus:ring-[#b87548]/10"
              />

              <p className="mt-2 text-xs text-[#99958c]">
                Use at least 6 characters.
              </p>
            </div>

            {message && (
              <div
                role="status"
                className={`rounded-xl border px-4 py-3 text-sm leading-6 ${
                  isError
                    ? "border-red-200 bg-red-50 text-red-700"
                    : "border-green-200 bg-green-50 text-green-800"
                }`}
              >
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center rounded-xl bg-[#173d32] px-5 py-4 text-sm font-semibold text-white shadow-lg shadow-[#173d32]/10 transition hover:-translate-y-0.5 hover:bg-[#102d25] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Create my account"}
              {!loading && <span className="ml-2">→</span>}
            </button>
          </form>

          <div className="my-8 flex items-center gap-4">
            <div className="h-px flex-1 bg-[#e8e0d4]" />
            <span className="text-xs text-[#99958c]">ALREADY A MEMBER?</span>
            <div className="h-px flex-1 bg-[#e8e0d4]" />
          </div>

          <p className="text-center text-sm text-[#777c75]">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-bold text-[#173d32] underline decoration-[#b87548] underline-offset-4 hover:text-[#b87548]"
            >
              Sign in
            </Link>
          </p>

          <Link
            href="/shop"
            className="mt-8 block text-center text-sm text-[#777c75] transition hover:text-[#173d32]"
          >
            ← Back to marketplace
          </Link>
        </div>
      </section>
    </main>
  );
}
