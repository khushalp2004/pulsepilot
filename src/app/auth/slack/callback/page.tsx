"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Activity, ShieldAlert, Sparkles, Loader } from "lucide-react";

function SlackCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const code = searchParams.get("code");
    const stateStr = searchParams.get("state");
    
    if (!code) {
      setStatus("error");
      setErrorMsg("Authorization code was not returned by Slack.");
      return;
    }

    // Extract projectId from state (format: state:::projectId)
    let projectId = "global";
    if (stateStr && stateStr.includes(":::")) {
      projectId = stateStr.split(":::")[1] || "global";
    }

    const exchangeCode = async () => {
      try {
        const response = await fetch("/api/integrations/oauth/slack", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code }),
        });
        const data = await response.json();

        if (!response.ok || !data.success) {
          setStatus("error");
          setErrorMsg(data.error || "Slack code exchange failed.");
          return;
        }

        // Successfully authenticated!
        setStatus("success");
        
        // Save the Slack OAuth token securely. In a real app, save to DB via API.
        // For this frontend-focused prototype, we use localStorage to pass to AlertsHub
        if (typeof window !== "undefined") {
          localStorage.setItem(`pp_slack_oauth_${projectId}`, "true");
          localStorage.setItem(`pp_slack_token_${projectId}`, data.accessToken);
          localStorage.setItem(`pp_slack_team_${projectId}`, data.teamName || "Workspace");
        }

        // Redirect back to settings page (Alerts Hub tab)
        setTimeout(() => {
          router.push("/settings?tab=alerts");
        }, 1200);
      } catch (err: any) {
        setStatus("error");
        setErrorMsg(err.message || "An unexpected error occurred during Slack OAuth callback processing.");
      }
    };

    exchangeCode();
  }, [searchParams, router]);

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
          Slack OAuth Verification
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
                Securing token handshake with Slack and retrieving channel scopes.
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
                Slack Connected!
              </h3>
              <p className="text-[11px] text-zinc-300 max-w-[280px] leading-relaxed mx-auto font-sans">
                Successfully authorized. Returning to system settings...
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
                OAuth Blocked
              </h3>
              <p className="text-[11px] text-zinc-400 max-w-[290px] leading-relaxed mx-auto font-mono bg-zinc-950/60 p-3 rounded-lg border border-zinc-900 select-all">
                {errorMsg}
              </p>
            </div>
            <button
              onClick={() => router.push("/settings?tab=alerts")}
              className="w-full h-10 rounded-xl bg-zinc-900 border border-zinc-850 hover:bg-zinc-800 text-zinc-350 font-bold transition-all text-xs font-mono cursor-pointer"
            >
              Return to Settings
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SlackCallbackPage() {
  return (
    <div className="min-h-screen bg-[#030303] flex items-center justify-center relative px-4 overflow-hidden bg-grid-pattern">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[350px] w-[350px] rounded-full bg-violet-600/10 blur-[130px]" />
      </div>
      <Suspense fallback={<div className="text-zinc-500 font-mono text-xs z-10">Loading auth...</div>}>
        <SlackCallbackContent />
      </Suspense>
    </div>
  );
}
