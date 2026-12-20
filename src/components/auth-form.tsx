"use client";

import { Activity, ArrowLeft, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const isRegister = mode === "register";

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isRegister ? { name, email, password } : { email, password }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Could not authenticate your account.");
      router.push("/");
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not authenticate your account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080c14] px-5 py-10 text-slate-100">
      <div className="mx-auto max-w-[420px]">
        <Link href="/" className="mb-9 inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-white"><ArrowLeft size={14} /> Back to dashboard</Link>
        <div className="rounded-3xl border border-white/[0.08] bg-[#0d131e] p-6 shadow-2xl shadow-black/20 sm:p-8">
          <Link href="/" className="mb-7 inline-flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-lime-300 text-[#0b1118]"><Activity size={19} /></span>
            <span className="text-xs font-extrabold tracking-[0.12em]">LIVE TRACKER</span>
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight text-white">{isRegister ? "Create your account" : "Welcome back"}</h1>
          <p className="mt-2 text-xs leading-5 text-slate-500">{isRegister ? "Save your teams and personalize your matchday. Your data stays on this computer." : "Sign in to see your saved teams and preferences."}</p>

          <form onSubmit={submit} className="mt-7 space-y-4">
            {isRegister && (
              <label className="block space-y-2 text-[11px] font-semibold text-slate-400">
                Name
                <input required minLength={2} maxLength={60} value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" className="h-11 w-full rounded-xl border border-white/[0.08] bg-[#080c14] px-3 text-sm text-slate-100 outline-none transition focus:border-lime-300/40" />
              </label>
            )}
            <label className="block space-y-2 text-[11px] font-semibold text-slate-400">
              Email
              <input required type="email" maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" className="h-11 w-full rounded-xl border border-white/[0.08] bg-[#080c14] px-3 text-sm text-slate-100 outline-none transition focus:border-lime-300/40" />
            </label>
            <label className="block space-y-2 text-[11px] font-semibold text-slate-400">
              Password
              <input required type="password" minLength={isRegister ? 10 : 1} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={isRegister ? "new-password" : "current-password"} className="h-11 w-full rounded-xl border border-white/[0.08] bg-[#080c14] px-3 text-sm text-slate-100 outline-none transition focus:border-lime-300/40" />
              {isRegister && <span className="block text-[10px] font-normal text-slate-600">Use at least 10 characters.</span>}
            </label>
            {error && <p role="alert" className="rounded-lg border border-rose-400/20 bg-rose-400/[0.05] p-3 text-xs text-rose-200">{error}</p>}
            <button disabled={loading} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-lime-300 text-xs font-bold text-[#10170c] transition hover:bg-lime-200 disabled:opacity-60">
              {loading && <LoaderCircle size={15} className="animate-spin" />}
              {loading ? "Please wait…" : isRegister ? "Create account" : "Sign in"}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-500">
            {isRegister ? "Already have an account?" : "New to Live Tracker?"}{" "}
            <Link href={isRegister ? "/login" : "/register"} className="font-semibold text-lime-200 hover:text-lime-100">{isRegister ? "Sign in" : "Create account"}</Link>
          </p>
        </div>
        <p className="mt-5 text-center text-[10px] leading-5 text-slate-600">Local authentication only · Passwords are securely hashed · No external account provider</p>
      </div>
    </div>
  );
}
