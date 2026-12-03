"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail, ShieldCheck, Sparkles, User } from "lucide-react";
import { FlowingThreads } from "@/components/FlowingThreads";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submitAuth(
    targetMode: "login" | "signup",
    payload: { name?: string; email: string; password: string }
  ) {
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/auth/${targetMode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed");
        setLoading(false);
        return;
      }
      if (data.user?.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    submitAuth(mode, { name, email, password });
  }

  return (
    <div className="relative min-h-[calc(100vh-160px)] bg-dawn flex items-center justify-center px-4 py-12 sm:py-16 overflow-hidden">
      <FlowingThreads variant="hero" />

      <div className="relative w-full max-w-md rounded-card bg-white p-7 sm:p-9 shadow-[0_24px_60px_-20px_rgba(47,26,163,0.22)] space-y-6">
        <div className="text-center space-y-2">
          <span className="inline-block rounded-full bg-off-white px-3.5 py-1 text-[12.5px] font-semibold text-spark">
            Buildemics Student Directory
          </span>
          <h1 className="text-[28px] font-semibold text-brand-ink tracking-[-0.03em]">
            {mode === "login" ? (
              <>
                Welcome <em className="font-accent not-italic text-spark">back.</em>
              </>
            ) : (
              <>
                Create your <em className="font-accent not-italic text-spark">profile.</em>
              </>
            )}
          </h1>
          <p className="text-[14.5px] text-ink-muted">
            Sign in to upload your resume, generate your AI card, and manage consent.
          </p>
        </div>

        {/* Pill Tabs */}
        <div className="grid grid-cols-2 p-1 rounded-full bg-chalk">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
            }}
            className={`py-2.5 rounded-full text-[14px] font-semibold transition-all cursor-pointer ${
              mode === "login"
                ? "bg-spark text-white shadow-xs"
                : "text-ink-muted hover:text-brand-ink"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError("");
            }}
            className={`py-2.5 rounded-full text-[14px] font-semibold transition-all cursor-pointer ${
              mode === "signup"
                ? "bg-spark text-white shadow-xs"
                : "text-ink-muted hover:text-brand-ink"
            }`}
          >
            Sign Up
          </button>
        </div>

        {error && (
          <div className="rounded-card-sm bg-red-50 border border-red-200 px-4 py-3 text-[13px] font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <div className="space-y-1.5">
              <label className="text-[13px] font-semibold text-brand-ink">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-ink-faint absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Kavya Rao"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-card-sm bg-chalk text-[14.5px] focus:bg-white focus:outline-none focus:shadow-[inset_0_0_0_1.5px_#5C1FD0,0_0_0_4px_#F4F2FF]"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-[13px] font-semibold text-brand-ink">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-ink-faint absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@school.edu"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-card-sm bg-chalk text-[14.5px] focus:bg-white focus:outline-none focus:shadow-[inset_0_0_0_1.5px_#5C1FD0,0_0_0_4px_#F4F2FF]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[13px] font-semibold text-brand-ink">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-ink-faint absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-card-sm bg-chalk text-[14.5px] focus:bg-white focus:outline-none focus:shadow-[inset_0_0_0_1.5px_#5C1FD0,0_0_0_4px_#F4F2FF]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full text-[15px] font-semibold bg-spark text-white hover:bg-spark-deep disabled:opacity-60 transition-colors shadow-raised cursor-pointer"
          >
            {loading
              ? "Please wait..."
              : mode === "login"
              ? "Sign In"
              : "Create Account"}
          </button>
        </form>

        {/* Instant Demo Access */}
        <div className="pt-5 border-t border-line-soft2 space-y-2.5">
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.09em] text-ink-faint text-center">
            Instant Demo Access
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={loading}
              onClick={() =>
                submitAuth("login", {
                  email: "demo@buildemics.com",
                  password: "student2026",
                })
              }
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full text-[13px] font-semibold bg-off-white text-spark hover:bg-haze transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Demo Student
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() =>
                submitAuth("login", {
                  email: "admin@buildemics.com",
                  password: "buildemics2026",
                })
              }
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full text-[13px] font-semibold bg-chalk text-brand-ink hover:bg-haze transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-spark" />
              Demo Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
