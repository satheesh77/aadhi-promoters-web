"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
  User,
  UserPlus,
} from "lucide-react";

type AuthMode = "register" | "login" | "reset";

interface AdminAuthGateProps {
  hasExistingAdmins: boolean;
}

export function AdminAuthGate({ hasExistingAdmins }: AdminAuthGateProps) {
  const router = useRouter();
  // Single-Admin Policy: allow registration ONLY when no admin exists yet
  const [mode, setMode] = useState<AuthMode>(
    hasExistingAdmins ? "login" : "register"
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [recoveryKey, setRecoveryKey] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const endpoint =
        mode === "register"
          ? "/api/admin/register"
          : mode === "reset"
          ? "/api/admin/reset"
          : "/api/admin/login";
      const payload =
        mode === "register"
          ? { name, email, password, confirmPassword }
          : mode === "reset"
          ? { email, recoveryKey, newPassword: password }
          : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Authentication failed.");
      }

      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-6">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-[#0F2942]/8">
        <div className="bg-gradient-to-r from-[#0F2942] to-[#086FB3] px-6 py-5 text-white">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-[#FDE68A]">
            <ShieldCheck className="h-3.5 w-3.5" />
            {hasExistingAdmins
              ? "Single-Admin Protected Access"
              : "Initial Admin Setup"}
          </div>
          <h2 className="mt-3 text-xl font-bold">
            {mode === "register"
              ? "Register Primary Administrator"
              : mode === "reset"
              ? "Recover Admin Password"
              : "Administrator Sign In"}
          </h2>
          <p className="mt-1 text-xs text-sky-100">
            {mode === "register"
              ? "Only one administrator account is permitted. Register once to unlock website SEO, properties, reviews, and FAQs."
              : mode === "reset"
              ? "Enter your ADMIN_RECOVERY_KEY from Hostinger Environment Variables to set a new password."
              : "Public registration is locked. Sign in with the single administrator account (credentials can be updated inside Admin Settings)."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-[#C9342B]">
              {error}
            </div>
          )}

          {mode === "register" && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Full Name *
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Karthick Dhandapani"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-[#0F2942] focus:border-[#086FB3] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Admin Email *
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@aadhipromotors.com"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-[#0F2942] focus:border-[#086FB3] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {mode === "reset" && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Server Recovery Key (ADMIN_RECOVERY_KEY) *
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  required
                  value={recoveryKey}
                  onChange={(e) => setRecoveryKey(e.target.value)}
                  placeholder="Enter ADMIN_RECOVERY_KEY"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-[#0F2942] focus:border-[#086FB3] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              {mode === "reset" ? "New Password *" : "Password *"}
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-sm text-[#0F2942] focus:border-[#086FB3] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {mode === "register" && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Confirm Password *
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-[#0F2942] focus:border-[#086FB3] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#086FB3] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#065A93] disabled:opacity-60"
          >
            {mode === "register" ? (
              <>
                <UserPlus className="h-4 w-4" />
                {submitting
                  ? "Creating Primary Admin..."
                  : "Create Single Admin Account"}
              </>
            ) : mode === "reset" ? (
              <>
                <KeyRound className="h-4 w-4" />
                {submitting ? "Resetting..." : "Reset Password & Sign In"}
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4" />
                {submitting ? "Signing In..." : "Sign In to Admin Panel"}
              </>
            )}
          </button>

          {hasExistingAdmins && (
            <div className="pt-1 text-center">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setMode((prev) => (prev === "reset" ? "login" : "reset"));
                }}
                className="text-xs font-semibold text-[#086FB3] hover:underline"
              >
                {mode === "reset"
                  ? "Back to Administrator Sign In"
                  : "Forgot password? Reset with Recovery Key"}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
