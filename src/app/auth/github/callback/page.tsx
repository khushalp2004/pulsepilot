"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Activity, ShieldAlert, Sparkles, Loader } from "lucide-react";
import { motion } from "framer-motion";

function GithubCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { loginWithDirectUser } = useAuth() as any; // Using custom session programmatic helper
  
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const code = searchParams.get("code");
    const stateStr = searchParams.get("state");
    
    if (!code) {
      setStatus("error");
      setErrorMsg("Authorization code was not returned by GitHub.");
      return;
    }

    let purpose = "login";
    let projectId = "global";

    if (stateStr && stateStr.includes(":::")) {
      const parts = stateStr.split(":::");
      if (parts.length >= 2) purpose = parts[1];
      if (parts.length >= 3) projectId = parts[2];
    }

    const exchangeCode = async () => {
      try {
        const response = await fetch(`/api/auth/callback?provider=github&code=${code}`);
        const data = await response.json();

        if (!response.ok || !data.success) {
          setStatus("error");
          setErrorMsg(data.error || "GitHub code exchange failed.");
          return;
        }

        // Successfully authenticated!
        setStatus("success");
        
        if (purpose === "integration") {
          // It's an integration auth from Alerts Hub
          if (typeof window !== "undefined") {
            localStorage.setItem(`pp_github_oauth_${projectId}`, "true");
            localStorage.setItem(`pp_github_token_${projectId}`, data.accessToken);
          }
          setTimeout(() => {
            router.push("/settings?tab=alerts");
          }, 1200);
        } else {
          // Standard login flow
          // Update global authentication state via custom helper
          if (loginWithDirectUser) {
            loginWithDirectUser(data.user);
          } else {
            // Fallback if context didn't load yet
            localStorage.setItem("pp_auth_user", JSON.stringify(data.user));
          }

          // Delay slightly for smooth transition
          setTimeout(() => {
            router.push("/dashboard");
          }, 1200);
        }
      } catch (err: any) {
        setStatus("error");
        setErrorMsg(err.message || "An unexpected error occurred during direct GitHub OAuth callback processing.");
      }
    };

    exchangeCode();
  }, [searchParams, router, loginWithDirectUser]);

  return (
    <div className="w-full max-w-[420px] relative z-10">
      {/* Brand Header */}
      <div className="flex flex-col items-center space-y-2 mb-8 select-none text-center">
        <div className="relative flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-cyan-500 p-[1px] shadow-[0_0_15px_rgba(139,92,246,0.2)]">
          <div className="flex h-full w-full items-center justify-center rounded-[7px] bg-zinc-950">
            <Activity className="h-5.5 w-5.5 text-violet-400" />
          </div>
        </div>
        <h1 className="text-zinc-100 font-bold text-lg font-mono">
          PulsePilot<span className="text-violet-400">.AI</span>
        </h1>
        <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
          Direct GitHub OAuth Verification
        </p>
      </div>

      {/* Main glass panel content */}
      <div className="glass-panel rounded-2xl border border-zinc-800/80 p-8 shadow-2xl relative">
        {status === "loading" && (
          <div className="flex flex-col items-center text-center space-y-6">
            <div className="relative flex h-16 w-16 items-center justify-center">
              <div className="absolute inset-0 rounded-full border border-violet-500/10 animate-ping" />
              <div className="absolute inset-0 rounded-full border-t border-violet-500 animate-spin" />
              <Loader className="h-7 w-7 text-violet-400 animate-pulse" />
            </div>
            <div className="space-y-2">
              <h3 className="text-zinc-100 font-bold text-sm font-mono uppercase tracking-wider">
                Exchanging Credentials...
              </h3>
              <p className="text-[11px] text-zinc-400 max-w-[280px] leading-relaxed mx-auto font-sans">
                Securing token handshake with GitHub OAuth Servers and retrieving organization scopes.
              </p>
            </div>
          </div>
        )}

        {status === "success" && (
          <div className="flex flex-col items-center text-center space-y-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.15)]">
              <Sparkles className="h-8 w-8 animate-pulse" />
            </div>
            <div className="space-y-2">
              <h3 className="text-emerald-400 font-bold text-sm font-mono uppercase tracking-wider">
                GitHub Connection Active!
              </h3>
              <p className="text-[11px] text-zinc-300 max-w-[280px] leading-relaxed mx-auto font-sans">
                Successfully authorized. Initializing telemetry console sessions...
              </p>
            </div>
          </div>
        )}

        {status === "error" && (
          <div className="flex flex-col items-center text-center space-y-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-500/15 border border-rose-500/25 text-rose-400">
              <ShieldAlert className="h-8 w-8" />
            </div>
            <div className="space-y-2">
              <h3 className="text-rose-400 font-bold text-sm font-mono uppercase tracking-wider">
                Direct OAuth Blocked
              </h3>
              <p className="text-[11px] text-zinc-400 max-w-[290px] leading-relaxed mx-auto font-mono bg-zinc-950/60 p-3 rounded-lg border border-zinc-900 select-all">
                {errorMsg}
              </p>
            </div>
            <button
              onClick={() => router.push("/login")}
              className="w-full h-10 rounded-xl bg-zinc-900 border border-zinc-850 hover:bg-zinc-800 text-zinc-350 font-bold transition-all text-xs font-mono cursor-pointer"
            >
              Return to Login Portal
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function GithubCallbackPage() {
  return (
    <div className="min-h-screen bg-[#030303] flex items-center justify-center relative px-4 overflow-hidden bg-grid-pattern">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[350px] w-[350px] rounded-full bg-violet-600/10 blur-[130px]" />
      </div>
      <Suspense fallback={
        <div className="glass-panel rounded-2xl border border-zinc-800/80 p-8 shadow-2xl relative w-full max-w-[420px] text-center font-mono text-xs text-zinc-500">
          Loading auth callbacks...
        </div>
      }>
        <GithubCallbackContent />
      </Suspense>
    </div>
  );
}
