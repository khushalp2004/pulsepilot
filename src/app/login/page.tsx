"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { motion } from "framer-motion";
import { Activity, Mail, Lock, ArrowRight, Eye, EyeOff } from "lucide-react";
import { isSupabaseAvailable } from "@/lib/supabase";

export default function LoginPage() {
  const { user, signIn, signUp, signInWithGithub, signInWithGoogle, loading } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);

  // If already logged in, redirect to workspace
  useEffect(() => {
    if (!loading && user) {
      router.push("/dashboard");
    }
  }, [user, loading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast("Please fill in all credential fields.", "error");
      return;
    }

    setAuthLoading(true);

    try {
      if (isSignUp) {
        const res = await signUp(email, password);
        if (!res.success) {
          toast(res.error || "An error occurred during account creation.", "error");
        } else {
          if (isSupabaseAvailable) {
            setVerificationSent(true);
            toast("Verification email sent.", "success");
          } else {
            router.push("/dashboard");
          }
        }
      } else {
        const res = await signIn(email, password);
        if (!res.success) {
          toast(res.error || "Invalid login credentials. Please check password.", "error");
        } else {
          router.push("/dashboard");
        }
      }
    } catch (err: any) {
      toast(err.message || "An unexpected auth error occurred.", "error");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleOAuth = async (provider: "github" | "google") => {
    setAuthLoading(true);
    try {
      const res = provider === "github" ? await signInWithGithub() : await signInWithGoogle();
      if (!res.success) {
        toast(res.error || `${provider.toUpperCase()} OAuth redirect failed.`, "error");
        setAuthLoading(false);
      }
    } catch (err: any) {
      toast(err.message || `${provider.toUpperCase()} OAuth redirect failed.`, "error");
      setAuthLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="h-screen w-screen bg-[#030303] flex items-center justify-center font-mono text-xs text-zinc-500">
        <div className="flex flex-col items-center space-y-4">
          <Activity className="h-6 w-6 text-violet-400 animate-pulse" />
          <span>Verifying Auth State...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#030303] flex items-center justify-center relative px-4 overflow-hidden bg-grid-pattern">
      {/* Background Glows */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[350px] w-[350px] rounded-full bg-violet-600/10 blur-[130px] animate-pulse-glow" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-[390px] relative z-10"
      >
        {/* Brand Logo Header */}
        <div className="flex flex-col items-center space-y-2 mb-8 select-none text-center">
          <Image src="/pulsepilot-svg.svg" alt="PulsePilot Logo" width={40} height={40} className="rounded-lg mb-2" />
          <h1 className="text-zinc-100 font-bold text-lg font-sans">
            PulsePilot
          </h1>
          <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
            Autonomous telemetry monitoring portal
          </p>
        </div>

        {/* Card Panel */}
        {verificationSent ? (
          <div className="glass-panel rounded-2xl border border-zinc-800/80 p-6 text-center space-y-5 shadow-2xl relative font-sans">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-500/10 text-violet-400 border border-violet-500/25 mx-auto animate-bounce">
              <Mail className="h-6 w-6" />
            </div>
            <div className="space-y-2">
              <h3 className="text-zinc-100 font-bold text-sm font-mono uppercase tracking-wider">Verify your email</h3>
              <p className="text-[11px] text-zinc-400 leading-normal font-sans normal-case">
                A verification link has been sent to <strong className="text-zinc-250 font-mono">{email}</strong>. 
                Please verify your email address to activate your PulsePilot workspace.
              </p>
            </div>
            <button
              onClick={() => {
                setVerificationSent(false);
                setIsSignUp(false);
                setEmail("");
                setPassword("");
              }}
              className="w-full h-11 rounded-xl bg-zinc-900 border border-zinc-850 hover:bg-zinc-800 text-zinc-300 font-bold transition-all text-xs font-mono cursor-pointer"
            >
              Back to Sign In
            </button>
          </div>
        ) : (
          <div className="glass-panel rounded-2xl border border-zinc-800/80 p-6 space-y-6 shadow-2xl relative">
            
            {/* Tabs */}
            <div className="flex rounded-xl border border-zinc-900 bg-zinc-950 p-[3px] text-xs font-mono font-semibold select-none">
              <button
                onClick={() => setIsSignUp(false)}
                className={`flex-1 py-1.5 rounded-lg text-center transition-all cursor-pointer ${!isSignUp ? "bg-zinc-900 text-zinc-200 border border-zinc-850" : "text-zinc-500 hover:text-zinc-400"}`}
              >
                Sign In
              </button>
              <button
                onClick={() => setIsSignUp(true)}
                className={`flex-1 py-1.5 rounded-lg text-center transition-all cursor-pointer ${isSignUp ? "bg-zinc-900 text-zinc-200 border border-zinc-850" : "text-zinc-500 hover:text-zinc-400"}`}
              >
                Sign Up
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
              <div className="space-y-1.5">
                <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-zinc-600" />
                  <input
                    type="email"
                    value={email}
                    disabled={authLoading}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full bg-zinc-900/60 border border-zinc-850 rounded-xl pl-9 pr-3.5 py-3 text-zinc-300 placeholder-zinc-700 focus:outline-none focus:border-zinc-700/80"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-zinc-600" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    disabled={authLoading}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-zinc-900/60 border border-zinc-850 rounded-xl pl-9 pr-10 py-3 text-zinc-300 placeholder-zinc-700 focus:outline-none focus:border-zinc-700/80"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-zinc-500 hover:text-zinc-300 transition-colors focus:outline-none cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full h-11 flex items-center justify-center space-x-2 rounded-xl bg-violet-600 text-violet-50 transition-all hover:bg-violet-500 active:scale-98 cursor-pointer text-xs font-bold disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_12px_rgba(139,92,246,0.2)]"
              >
                <span>{isSignUp ? "Create Workspace Account" : "Access Workspace"}</span>
                {authLoading ? (
                  <Activity className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ArrowRight className="h-3.5 w-3.5" />
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="relative flex py-1 items-center select-none">
              <div className="flex-grow border-t border-zinc-900"></div>
              <span className="flex-shrink mx-4 text-[9px] font-mono text-zinc-600 uppercase tracking-widest">or continue with</span>
              <div className="flex-grow border-t border-zinc-900"></div>
            </div>

            {/* OAuth Buttons Grid */}
            <div className="grid grid-cols-2 gap-3.5 pt-1">
              {/* Google OAuth Button */}
              <button
                onClick={() => handleOAuth("google")}
                disabled={authLoading}
                className="h-11 flex items-center justify-center space-x-2 rounded-xl border border-zinc-850 bg-zinc-900/40 hover:bg-zinc-900 transition-all active:scale-98 cursor-pointer text-[11px] font-bold text-zinc-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                </svg>
                <span>Google</span>
              </button>

              {/* GitHub OAuth Button */}
              <button
                onClick={() => handleOAuth("github")}
                disabled={authLoading}
                className="h-11 flex items-center justify-center space-x-2 rounded-xl border border-zinc-850 bg-zinc-900/40 hover:bg-zinc-900 transition-all active:scale-98 cursor-pointer text-[11px] font-bold text-zinc-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="h-4 w-4 fill-current text-zinc-300" viewBox="0 0 24 24">
                  <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                </svg>
                <span>GitHub</span>
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
