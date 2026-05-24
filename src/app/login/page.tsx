"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { motion } from "framer-motion";
import { Activity, Mail, Lock, ArrowRight, Eye, EyeOff, Sparkles, Shield, Zap } from "lucide-react";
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
    <div className="min-h-screen bg-[#030303] flex relative overflow-hidden">
      
      {/* === Left Panel — Branding Showcase === */}
      <div className="hidden lg:flex lg:w-[55%] relative items-center justify-center bg-[#050505] overflow-hidden">
        {/* Animated gradient mesh */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-violet-600/15 blur-[150px] animate-pulse" />
          <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-cyan-500/10 blur-[130px]" />
          <div className="absolute top-[40%] left-[60%] w-[300px] h-[300px] rounded-full bg-fuchsia-500/8 blur-[100px]" />
        </div>

        {/* Grid overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

        {/* Content */}
        <div className="relative z-10 max-w-md px-12 space-y-10">
          {/* Logo + tagline */}
          <div className="space-y-6">
            <div className="flex items-center space-x-3">
              <Image src="/pulsepilot-svg.svg" alt="PulsePilot Logo" width={44} height={44} className="rounded-xl" />
              <div>
                <h1 className="text-2xl font-extrabold text-white tracking-tight font-sans">PulsePilot</h1>
                <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-[0.15em]">AI Observability Platform</p>
              </div>
            </div>

            <h2 className="text-[28px] font-extrabold text-transparent bg-clip-text bg-gradient-to-br from-white via-zinc-200 to-zinc-500 leading-tight tracking-tight font-sans">
              Real-time AI diagnostics for modern infrastructure
            </h2>

            <p className="text-sm text-zinc-400 leading-relaxed">
              Monitor, detect, and resolve production incidents autonomously with deep LLM-powered root cause analysis and intelligent runbook correlation.
            </p>
          </div>

          {/* Feature pills */}
          <div className="space-y-4">
            {[
              { icon: Sparkles, text: "Groq LLM-Powered Diagnostics", desc: "Sub-second AI root cause extraction" },
              { icon: Shield, text: "RAG Runbook Correlation", desc: "Vectorized internal protocol matching" },
              { icon: Zap, text: "Real-time WebSocket Telemetry", desc: "Live Supabase ingestion streaming" },
            ].map((feat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + idx * 0.15, duration: 0.5 }}
                className="flex items-start space-x-4 group"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-400 shrink-0 group-hover:bg-violet-500/20 transition-colors">
                  <feat.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-zinc-200 font-sans">{feat.text}</p>
                  <p className="text-[11px] text-zinc-500">{feat.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Social proof */}
          <div className="border-t border-white/5 pt-6 space-y-3">
            <div className="flex items-center space-x-3">
              <div className="flex -space-x-2">
                {["bg-violet-500", "bg-cyan-500", "bg-fuchsia-500", "bg-emerald-500"].map((color, i) => (
                  <div key={i} className={`h-7 w-7 rounded-full ${color} border-2 border-[#050505] flex items-center justify-center text-[8px] font-bold text-white`}>
                    {["K", "A", "J", "M"][i]}
                  </div>
                ))}
              </div>
              <div>
                <p className="text-xs font-bold text-zinc-300">Trusted by 2,400+ engineers</p>
                <p className="text-[10px] text-zinc-500">across 120+ production environments</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* === Right Panel — Auth Form === */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 relative">
        {/* Subtle glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[400px] w-[400px] rounded-full bg-violet-600/8 blur-[150px]" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-[420px] relative z-10"
        >
          {/* Mobile logo (visible only on small screens) */}
          <div className="lg:hidden flex flex-col items-center space-y-2 mb-10 select-none text-center">
            <Image src="/pulsepilot-svg.svg" alt="PulsePilot Logo" width={44} height={44} className="rounded-xl" />
            <h1 className="text-zinc-100 font-extrabold text-xl font-sans tracking-tight">PulsePilot</h1>
            <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-[0.15em]">AI Observability Platform</p>
          </div>

          {/* Auth heading */}
          <div className="mb-8 space-y-2">
            <h2 className="text-2xl font-extrabold text-white tracking-tight font-sans">
              {isSignUp ? "Create your workspace" : "Welcome back"}
            </h2>
            <p className="text-sm text-zinc-500">
              {isSignUp ? "Set up your PulsePilot observability workspace." : "Sign in to your PulsePilot workspace."}
            </p>
          </div>

          {/* Card Panel */}
          {verificationSent ? (
            <div className="bg-zinc-950/60 backdrop-blur-2xl rounded-2xl border border-white/10 p-8 text-center space-y-6 shadow-[0_0_60px_-15px_rgba(139,92,246,0.15)]">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-400 border border-violet-500/25 mx-auto">
                <Mail className="h-7 w-7" />
              </div>
              <div className="space-y-2">
                <h3 className="text-white font-bold text-base font-sans">Check your inbox</h3>
                <p className="text-[13px] text-zinc-400 leading-relaxed">
                  We sent a verification link to <strong className="text-zinc-200 font-mono text-xs">{email}</strong>. 
                  Click the link to activate your workspace.
                </p>
              </div>
              <button
                onClick={() => {
                  setVerificationSent(false);
                  setIsSignUp(false);
                  setEmail("");
                  setPassword("");
                }}
                className="w-full h-12 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-zinc-300 font-bold transition-all text-sm cursor-pointer"
              >
                Back to Sign In
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* OAuth buttons — first for social proof */}
              <div className="grid grid-cols-2 gap-3">
                {/* Google OAuth */}
                <button
                  onClick={() => handleOAuth("google")}
                  disabled={authLoading}
                  className="h-12 flex items-center justify-center space-x-2.5 rounded-xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.07] transition-all active:scale-[0.98] cursor-pointer text-sm font-semibold text-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg className="h-4.5 w-4.5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                  </svg>
                  <span>Google</span>
                </button>

                {/* GitHub OAuth */}
                <button
                  onClick={() => handleOAuth("github")}
                  disabled={authLoading}
                  className="h-12 flex items-center justify-center space-x-2.5 rounded-xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.07] transition-all active:scale-[0.98] cursor-pointer text-sm font-semibold text-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg className="h-4.5 w-4.5 fill-current text-zinc-200" viewBox="0 0 24 24">
                    <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                  </svg>
                  <span>GitHub</span>
                </button>
              </div>

              {/* Divider */}
              <div className="relative flex items-center select-none">
                <div className="flex-grow border-t border-white/5"></div>
                <span className="flex-shrink mx-4 text-[11px] text-zinc-600 font-medium">or continue with email</span>
                <div className="flex-grow border-t border-white/5"></div>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] text-zinc-400 font-semibold block">Email address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-600" />
                    <input
                      type="email"
                      value={email}
                      disabled={authLoading}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="w-full bg-white/[0.03] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20 transition-all"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] text-zinc-400 font-semibold block">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-600" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      disabled={authLoading}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-white/[0.03] border border-white/10 rounded-xl pl-10 pr-12 py-3 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20 transition-all"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-3.5 text-zinc-500 hover:text-zinc-300 transition-colors focus:outline-none cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full h-12 flex items-center justify-center space-x-2 rounded-xl bg-white text-[#050505] font-bold text-sm transition-all hover:bg-zinc-200 active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                >
                  <span>{isSignUp ? "Create workspace" : "Sign in"}</span>
                  {authLoading ? (
                    <Activity className="h-4 w-4 animate-spin" />
                  ) : (
                    <ArrowRight className="h-4 w-4" />
                  )}
                </button>
              </form>

              {/* Toggle */}
              <p className="text-center text-sm text-zinc-500">
                {isSignUp ? "Already have a workspace?" : "Don\u0027t have a workspace?"}{" "}
                <button
                  onClick={() => setIsSignUp(!isSignUp)}
                  className="text-white font-semibold hover:text-violet-400 transition-colors cursor-pointer"
                >
                  {isSignUp ? "Sign in" : "Create one"}
                </button>
              </p>
            </div>
          )}

          {/* Footer note */}
          <p className="text-center text-[10px] text-zinc-600 mt-8 leading-relaxed">
            By continuing, you agree to PulsePilot&apos;s Terms of Service and Privacy Policy.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
