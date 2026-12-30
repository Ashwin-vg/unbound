"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert, Lock, ArrowRight, Loader2 } from "lucide-react";
import { api, getToken, setToken } from "../lib/api";

export default function AuthPortal() {
  const router = useRouter();
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (getToken()) {
      router.replace("/dashboard");
    }
  }, [router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login" ? { email, password } : { name, email, password };
      const res = await api.post(endpoint, payload);
      setToken(res.data.access_token);
      router.push("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Authentication failed. Verify backend & credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-[#f1f1f3] flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-amber-600/15 border border-amber-500/30 text-amber-400 mb-4">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <p className="text-[11px] tracking-[0.45em] text-neutral-500 uppercase">
            Unbound Systems
          </p>
          <h1 className="text-4xl font-bold tracking-[0.22em] text-white mt-2">
            BLACKBOX
          </h1>
          <p className="text-sm text-neutral-400 mt-2">
            Digital Investigation Simulator — Every trace tells a story.
          </p>
          <div className="inline-flex items-center gap-2 mt-4 border border-emerald-900/70 bg-emerald-950/40 px-3.5 py-1 rounded-full text-xs text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            System Online
          </div>
        </div>

        {/* Auth Card */}
        <div className="bg-[#121317] border border-[#24262e] rounded-xl p-6 shadow-2xl">
          <div className="grid grid-cols-2 gap-2 p-1 bg-[#0a0a0c] rounded-lg border border-[#24262e] mb-6">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`py-2 text-xs font-semibold uppercase tracking-wider rounded-md transition-colors cursor-pointer ${
                mode === "login"
                  ? "bg-[#1d1f26] text-amber-400 border border-amber-500/30"
                  : "text-neutral-400 hover:text-neutral-200"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
              }}
              className={`py-2 text-xs font-semibold uppercase tracking-wider rounded-md transition-colors cursor-pointer ${
                mode === "register"
                  ? "bg-[#1d1f26] text-amber-400 border border-amber-500/30"
                  : "text-neutral-400 hover:text-neutral-200"
              }`}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-950/40 border border-red-900/60 text-xs text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <div>
                <label className="block text-xs font-medium text-neutral-400 mb-1.5">
                  Investigator Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Agent M. Vance"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0a0a0c] border border-[#262832] text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-amber-500/60"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-neutral-400 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="investigator@blackbox.local"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0a0a0c] border border-[#262832] text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-amber-500/60"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-400 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0a0a0c] border border-[#262832] text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-amber-500/60"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-black font-semibold text-sm transition-colors cursor-pointer"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Lock className="w-4 h-4" />
              )}
              {mode === "login" ? "Access Workstation" : "Create Investigator ID"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
