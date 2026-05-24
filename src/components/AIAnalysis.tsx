"use client";

import React, { useState, useEffect } from "react";
import { useSimulation } from "@/context/SimulationContext";
import { usePlanGate, getMinPlan } from "@/lib/planGate";
import { Brain, Sparkles, AlertOctagon, Layers, ShieldCheck, HelpCircle, ExternalLink, Loader2, Lock, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

// Custom SVG Icons to prevent dependency version conflicts
const GithubIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    width="24"
    height="24"
    stroke="currentColor"
    strokeWidth="2"
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

const SlackIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    width="24"
    height="24"
    stroke="currentColor"
    strokeWidth="2"
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <rect width="3" height="8" x="13" y="2" rx="1.5" />
    <path d="M19 8.5a1.5 1.5 0 1 1-3 0V10h1.5A1.5 1.5 0 0 1 19 8.5z" />
    <rect width="3" height="8" x="8" y="14" rx="1.5" />
    <path d="M5 15.5a1.5 1.5 0 1 1 3 0V14H6.5A1.5 1.5 0 0 1 5 15.5z" />
    <rect width="8" height="3" x="2" y="13" rx="1.5" />
    <path d="M8.5 19a1.5 1.5 0 1 1 0-3H10v1.5a1.5 1.5 0 0 1-1.5 1.5z" />
    <rect width="8" height="3" x="14" y="8" rx="1.5" />
    <path d="M15.5 5a1.5 1.5 0 1 1 0 3H14V6.5A1.5 1.5 0 0 1 15.5 5z" />
  </svg>
);

export default function AIAnalysis() {
  const { aiAnalysis, scenario, activeProject, runDiagnostics, isDiagnosing } = useSimulation();
  const { canAccess, gateOrRedirect, billingPlan } = usePlanGate();

  const [hasDiagnosed, setHasDiagnosed] = useState(false);
  const [causeLen, setCauseLen] = useState(0);
  const [servicesLen, setServicesLen] = useState(0);
  const [fixLen, setFixLen] = useState(0);
  const [animatedConfidence, setAnimatedConfidence] = useState(0);

  // Integration ticket states
  const [githubTicket, setGithubTicket] = useState<{ id: string; url: string } | null>(null);
  const [jiraTicket, setJiraTicket] = useState<{ id: string; url: string } | null>(null);
  const [slackAlert, setSlackAlert] = useState<{ id: string; url: string } | null>(null);
  const [loadingType, setLoadingType] = useState<string | null>(null);
  const [isFetchingLatest, setIsFetchingLatest] = useState(true);
  const [localAiAnalysis, setLocalAiAnalysis] = useState<any>(null);

  const displayAnalysis = localAiAnalysis || aiAnalysis;

  // Fetch the latest diagnosis from the DB when the component mounts or project changes
  useEffect(() => {
    if (!activeProject) return;
    let isMounted = true;
    
    const fetchLatestDiagnosis = async () => {
      setIsFetchingLatest(true);
      try {
        const res = await fetch(`/api/ai/diagnose/latest?projectId=${activeProject.id}`);
        const data = await res.json();
        
        if (data.success && data.analysis && isMounted) {
          setLocalAiAnalysis(data.analysis);
          setHasDiagnosed(true);
        }
      } catch (err) {
        console.error("Failed to fetch latest diagnosis:", err);
      } finally {
        if (isMounted) setIsFetchingLatest(false);
      }
    };
    
    fetchLatestDiagnosis();
    return () => { isMounted = false; };
  }, [activeProject]);

  // Reset ticket states on scenario change
  useEffect(() => {
    setGithubTicket(null);
    setJiraTicket(null);
    setSlackAlert(null);
    setHasDiagnosed(false);
    setLocalAiAnalysis(null);
  }, [scenario]);

  const handleCreateIntegration = async (type: "github" | "jira" | "slack") => {
    // Plan gate check
    if (!gateOrRedirect(type)) return;
    
    setLoadingType(type);
    try {
      const projectId = activeProject?.id || "global";
      const storedOAuth = localStorage.getItem(`pp_github_oauth_${projectId}`) === "true";
      const storedGithubToken = storedOAuth ? localStorage.getItem(`pp_github_token_${projectId}`) || "" : "";
      const storedPat = localStorage.getItem(`pp_github_pat_${projectId}`) || localStorage.getItem("pp_github_pat") || "";
      const storedOwner = localStorage.getItem(`pp_github_owner_${projectId}`) || localStorage.getItem("pp_github_owner") || "";
      const storedRepo = localStorage.getItem(`pp_github_repo_${projectId}`) || localStorage.getItem("pp_github_repo") || "";
      const slackToken = localStorage.getItem(`pp_slack_token_${projectId}`) || "";
      const slackChannel = localStorage.getItem(`pp_slack_channel_${projectId}`) || "";
      const jiraToken = localStorage.getItem(`pp_jira_token_${projectId}`) || "";
      const jiraProject = localStorage.getItem(`pp_jira_project_${projectId}`) || "";
      const jiraCloudId = localStorage.getItem(`pp_jira_cloudId_${projectId}`) || "";

      const response = await fetch("/api/integrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          incidentId: scenario,
          title: displayAnalysis.rootCause,
          description: `Affected Services: ${displayAnalysis.affectedServices}\nSuggested Fix: ${displayAnalysis.suggestedFix}`,
          githubPat: storedGithubToken || storedPat,
          githubOwner: storedOwner,
          githubRepo: storedRepo,
          slackToken,
          slackChannel,
          jiraToken,
          jiraProject,
          jiraCloudId
        })
      });
      const data = await response.json();
      if (data.success) {
        if (type === "github") {
          setGithubTicket({ id: data.ticketId, url: data.url });
        } else if (type === "jira") {
          setJiraTicket({ id: data.ticketId, url: data.url });
        } else if (type === "slack") {
          setSlackAlert({ id: data.ticketId, url: data.url });
        }
      }
    } catch (e) {
      console.error(`Failed to trigger ${type} integration:`, e);
    } finally {
      setLoadingType(null);
    }
  };

  // Animate confidence score and type diagnostic texts
  useEffect(() => {
    // 1. Confidence score animation
    let confidenceInterval: NodeJS.Timeout;
    setAnimatedConfidence(0);
    
    // Ramping up confidence percentage
    const targetConfidence = displayAnalysis.confidence;
    let currentConf = 0;
    confidenceInterval = setInterval(() => {
      if (currentConf >= targetConfidence) {
        clearInterval(confidenceInterval);
      } else {
        currentConf += Math.ceil((targetConfidence - currentConf) * 0.15) || 1;
        if (currentConf > targetConfidence) currentConf = targetConfidence;
        setAnimatedConfidence(currentConf);
      }
    }, 30);

    // 2. Typing animation logic
    let isMounted = true;
    let currentCauseLen = 0;
    let currentServicesLen = 0;
    let currentFixLen = 0;

    setCauseLen(0);
    setServicesLen(0);
    setFixLen(0);

    const causeStr = displayAnalysis.rootCause;
    const servicesStr = displayAnalysis.affectedServices;
    const fixStr = displayAnalysis.suggestedFix;

    let timer1: NodeJS.Timeout;
    let timer2: NodeJS.Timeout;
    let timer3: NodeJS.Timeout;

    // Type Root Cause first
    const typeCause = () => {
      if (!isMounted) return;
      if (currentCauseLen < causeStr.length) {
        currentCauseLen++;
        setCauseLen(currentCauseLen);
        timer1 = setTimeout(typeCause, 15);
      } else {
        // Once root cause is typed, type affected services
        typeServices();
      }
    };

    const typeServices = () => {
      if (!isMounted) return;
      if (currentServicesLen < servicesStr.length) {
        currentServicesLen++;
        setServicesLen(currentServicesLen);
        timer2 = setTimeout(typeServices, 12);
      } else {
        // Once services are typed, type suggested fix
        typeFix();
      }
    };

    const typeFix = () => {
      if (!isMounted) return;
      if (currentFixLen < fixStr.length) {
        currentFixLen++;
        setFixLen(currentFixLen);
        timer3 = setTimeout(typeFix, 8);
      }
    };

    typeCause();

    return () => {
      isMounted = false;
      clearInterval(confidenceInterval);
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [displayAnalysis]);

  // Visual markers based on Severity
  const getSeverityBadge = () => {
    const sev = displayAnalysis.severity;
    if (sev === "Critical") return "bg-rose-500/10 text-rose-400 border-rose-500/30";
    if (sev === "High") return "bg-amber-500/10 text-amber-400 border-amber-500/30";
    if (sev === "Warning") return "bg-yellow-500/10 text-yellow-400 border-yellow-500/30";
    return "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
  };

  // SVG parameters for radial gauge
  const strokeWidth = 5;
  const radius = 32 - strokeWidth / 2 - 1; // 28.5 to prevent stroke clipping
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (animatedConfidence / 100) * circumference;

  return (
    <div className="animate-fadeIn space-y-8">
      
      {/* Section Heading */}
      <div className="flex items-center space-x-2.5">
        <Brain className="h-6 w-6 text-violet-400" />
        <h2 className="text-xl font-bold tracking-tight text-white font-sans">AI Incident Analysis</h2>
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-violet-500"></span>
        </span>
      </div>

      <div className="space-y-6">
        
        {/* Diagnostic Core Card */}
        <div className="bg-zinc-950/40 backdrop-blur-2xl rounded-2xl border border-white/10 shadow-[0_0_60px_-15px_rgba(139,92,246,0.15)] p-8 relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 via-transparent to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
            
            {/* Glowing Orbs */}
            <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-violet-500/10 blur-[80px] pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-cyan-500/10 blur-[80px] pointer-events-none" />
            
            {/* Plan Gate Overlay for Free Users */}
            {!canAccess("ai_diagnostics") && (
              <div className="absolute inset-0 z-30 backdrop-blur-[6px] bg-zinc-950/70 rounded-xl flex flex-col items-center justify-center space-y-4 p-6">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-violet-500/10 border border-violet-500/30">
                  <Lock className="h-6 w-6 text-violet-400" />
                </div>
                <h3 className="text-lg font-bold text-zinc-100 text-center">AI Diagnostics Requires Pro Plan</h3>
                <p className="text-xs text-zinc-400 text-center max-w-xs leading-relaxed">
                  Unlock Groq-powered root cause analysis, severity estimation, and AI-suggested action plans by upgrading to Pro.
                </p>
                <button 
                  onClick={() => gateOrRedirect("ai_diagnostics")}
                  className="px-5 py-2 rounded-lg bg-gradient-to-r from-violet-600 to-cyan-500 text-white text-xs font-bold hover:opacity-90 transition-all shadow-lg shadow-violet-500/20"
                >
                  Upgrade to Pro →
                </button>
              </div>
            )}
            
            {/* Glowing Aura */}
            <div className="absolute -top-12 -left-12 h-48 w-48 rounded-full bg-violet-500/5 blur-[50px] pointer-events-none" />
            
            {/* Header Area */}
            <div className="flex items-start justify-between border-b border-white/10 pb-6 mb-6 relative z-10">
              <div className="flex items-center space-x-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/10 text-violet-400 border border-violet-500/20">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="text-md font-semibold text-zinc-200">Incident Diagnosis</h3>
                    <span className={cn("px-2 py-0.5 rounded-full text-[9px] font-bold border", getSeverityBadge())}>
                      {displayAnalysis.severity}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-500 mt-0.5">Autonomous root cause extraction agent.</p>
                </div>
              </div>

              {/* Circular confidence gauge */}
              <div className="relative flex items-center justify-center h-16 w-16 select-none shrink-0 mr-1 mt-1">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 64 64">
                  <circle
                    cx="32"
                    cy="32"
                    r={radius}
                    className="stroke-[#111]"
                    strokeWidth={strokeWidth}
                    fill="transparent"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r={radius}
                    className="stroke-violet-500 transition-all duration-300 ease-out"
                    strokeWidth={strokeWidth}
                    fill="transparent"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center text-center">
                  <span className="text-xs font-bold text-zinc-100">{animatedConfidence}%</span>
                  <span className="text-[7px] text-zinc-500 font-mono">CONF</span>
                </div>
              </div>
            </div>

            {/* Content Area */}
            {!hasDiagnosed ? (
              <div className="flex flex-col items-center justify-center py-16 space-y-6 z-10 relative">
                {isDiagnosing || isFetchingLatest ? (
                  <>
                    <Loader2 className="w-10 h-10 animate-spin text-violet-500" />
                    <p className="text-zinc-400 font-mono text-xs animate-pulse">
                      {isFetchingLatest ? "Fetching latest AI diagnostic state from database..." : "Running AI telemetry heuristics..."}
                    </p>
                  </>
                ) : (
                  <>
                    <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/20 to-cyan-500/20 border border-white/10 shadow-[0_0_40px_rgba(139,92,246,0.2)]">
                      <Brain className="w-10 h-10 text-white" />
                    </div>
                    <div className="text-center space-y-3">
                      <h4 className="text-transparent bg-clip-text bg-gradient-to-r from-white to-zinc-400 font-bold text-xl font-sans tracking-tight">System Telemetry Ready</h4>
                      <p className="text-zinc-400 text-[13px] max-w-sm leading-relaxed">
                        Click below to run deep AI diagnostics on the current log stream and extract root causes.
                      </p>
                    </div>
                    <button
                      onClick={async () => {
                        const result = await runDiagnostics();
                        if (result) setLocalAiAnalysis(result);
                        setHasDiagnosed(true);
                      }}
                      disabled={isDiagnosing || !canAccess("ai_diagnostics")}
                      className="px-6 py-2.5 rounded-lg bg-white text-[#050505] hover:bg-zinc-200 font-bold text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Run Deep AI Diagnostics</span>
                    </button>
                  </>
                )}
              </div>
            ) : (
              <>
                {/* Diagnostic Fields (Typing layout) */}
            <div className="space-y-5 font-mono text-xs text-zinc-300 relative z-10">
              
              {/* Root Cause */}
              <div className="space-y-2 p-5 rounded-xl bg-black/40 border border-white/10 shadow-inner">
                <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold flex items-center gap-2 mb-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse" />
                  Detected Root Cause
                </span>
                <div className="pl-3.5 border-l-2 border-white/5">
                  <p className="text-white font-medium text-[13px] cursor-blink leading-relaxed min-h-[20px] break-words">
                    {displayAnalysis.rootCause.substring(0, causeLen)}
                  </p>
                </div>
              </div>

              {/* Impacted services */}
              <div className="space-y-2 p-5 rounded-xl bg-black/40 border border-white/10 shadow-inner">
                <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold flex items-center gap-2 mb-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  Affected Services
                </span>
                <div className="pl-3.5 border-l-2 border-white/5">
                  <p className="text-violet-300 font-semibold leading-relaxed min-h-[16px] text-[13px] break-words">
                    {displayAnalysis.affectedServices.substring(0, servicesLen)}
                  </p>
                </div>
              </div>

              {/* Suggested fix */}
              <div className="space-y-2 p-5 rounded-xl bg-black/40 border border-white/10 shadow-inner">
                <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold flex items-center gap-2 mb-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  AI Recommended Mitigations
                </span>
                <div className="pl-3.5 border-l-2 border-white/5">
                  <p className="text-zinc-300 leading-relaxed min-h-[36px] text-[13px] break-words">
                    {displayAnalysis.suggestedFix.substring(0, fixLen)}
                  </p>
                </div>
              </div>

              {/* Git Revision History Correlation Engine */}
              <div className="space-y-2 p-4 rounded-xl bg-[#050505] border border-violet-500/10 mt-4 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-violet-500/[0.03] via-transparent to-transparent pointer-events-none" />
                <div className="flex items-center justify-between relative z-10">
                  <span className="text-[10px] text-violet-400 uppercase tracking-widest font-bold block flex items-center space-x-1">
                    <GithubIcon className="h-3.5 w-3.5 text-violet-400" />
                    <span>Git VCS Revision Correlation</span>
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-violet-500/10 text-violet-400 border border-violet-500/20 text-[9px] font-mono select-none">
                    vcs_sync: active
                  </span>
                </div>
                
                {scenario === "DB_POOL_EXHAUSTED" && (
                  <div className="space-y-2 animate-fadeIn relative z-10">
                    <p className="text-[10px] text-zinc-400 leading-normal">
                      Anomalous logs align with recent commits in repo **payment-service** (Outage onset: 12m ago):
                    </p>
                    <div className="space-y-1.5 font-mono text-[10px]">
                      <div className="flex items-start justify-between bg-[#111] p-2 rounded border border-white/5 hover:border-violet-500/30 transition-all select-all">
                        <div>
                          <span className="text-rose-400 font-bold">aef921d</span> - <span className="text-zinc-200">perf: implement parallel connection pooling threads for checkout payments</span>
                          <span className="block text-[8px] text-zinc-500 mt-1">Author: John Doe &lt;j.doe@stripe-gateway.com&gt; &bull; 12 minutes ago</span>
                        </div>
                        <span className="px-1 rounded bg-rose-500/10 text-rose-400 text-[8px] font-bold self-start mt-0.5">SUSPECT</span>
                      </div>
                      <div className="flex items-start justify-between bg-[#111] p-2 rounded border border-white/5 select-all">
                        <div>
                          <span className="text-zinc-400 font-bold">cdb192e</span> - <span className="text-zinc-300">chore: upgrade database driver for RDS PostgreSQL cluster</span>
                          <span className="block text-[8px] text-zinc-500 mt-1">Author: Alice Smith &lt;alice.s@devops.co&gt; &bull; 1 hour ago</span>
                        </div>
                        <span className="px-1 rounded bg-white/5 text-zinc-500 text-[8px] font-bold self-start mt-0.5">STABLE</span>
                      </div>
                    </div>
                  </div>
                )}

                {scenario === "CHECKOUT_SPIKE" && (
                  <div className="space-y-2 animate-fadeIn relative z-10">
                    <p className="text-[10px] text-zinc-400 leading-normal">
                      Anomalous logs align with recent commits in repo **checkout-gateway** (Outage onset: 15m ago):
                    </p>
                    <div className="space-y-1.5 font-mono text-[10px]">
                      <div className="flex items-start justify-between bg-[#111] p-2 rounded border border-white/5 hover:border-violet-500/30 transition-all select-all">
                        <div>
                          <span className="text-rose-400 font-bold">90b82f1</span> - <span className="text-zinc-200">feat: integrate Stripe charge gateway endpoints directly to API router</span>
                          <span className="block text-[8px] text-zinc-500 mt-1">Author: Bob Johnson &lt;bob.j@checkout-api.io&gt; &bull; 15 minutes ago</span>
                        </div>
                        <span className="px-1 rounded bg-rose-500/10 text-rose-400 text-[8px] font-bold self-start mt-0.5">SUSPECT</span>
                      </div>
                      <div className="flex items-start justify-between bg-[#111] p-2 rounded border border-white/5 select-all">
                        <div>
                          <span className="text-zinc-400 font-bold">1d82ea9</span> - <span className="text-zinc-300">refactor: clean up billing context provider states</span>
                          <span className="block text-[8px] text-zinc-500 mt-1">Author: Charlie Brown &lt;charlie@company.com&gt; &bull; 2 hours ago</span>
                        </div>
                        <span className="px-1 rounded bg-white/5 text-zinc-500 text-[8px] font-bold self-start mt-0.5">STABLE</span>
                      </div>
                    </div>
                  </div>
                )}

                {scenario === "AUTH_LATENCY" && (
                  <div className="space-y-2 animate-fadeIn relative z-10">
                    <p className="text-[10px] text-zinc-400 leading-normal">
                      Anomalous logs align with recent commits in repo **auth-service** (Outage onset: 8m ago):
                    </p>
                    <div className="space-y-1.5 font-mono text-[10px]">
                      <div className="flex items-start justify-between bg-[#111] p-2 rounded border border-white/5 hover:border-violet-500/30 transition-all select-all">
                        <div>
                          <span className="text-rose-400 font-bold">a112df8</span> - <span className="text-zinc-200">fix: modify JWT token cookie verification cache policy</span>
                          <span className="block text-[8px] text-zinc-500 mt-1">Author: David Lee &lt;david.l@auth-security.net&gt; &bull; 8 minutes ago</span>
                        </div>
                        <span className="px-1 rounded bg-rose-500/10 text-rose-400 text-[8px] font-bold self-start mt-0.5">SUSPECT</span>
                      </div>
                      <div className="flex items-start justify-between bg-[#111] p-2 rounded border border-white/5 select-all">
                        <div>
                          <span className="text-zinc-400 font-bold">ee82cb4</span> - <span className="text-zinc-300">chore: update volatile-lru eviction limit config on Redis Session cluster</span>
                          <span className="block text-[8px] text-zinc-500 mt-1">Author: Eve Miller &lt;eve@devops.co&gt; &bull; 45 minutes ago</span>
                        </div>
                        <span className="px-1 rounded bg-white/5 text-zinc-500 text-[8px] font-bold self-start mt-0.5">STABLE</span>
                      </div>
                    </div>
                  </div>
                )}

                {scenario === "HEALTHY" && (
                  <div className="text-[10px] text-zinc-500 italic py-2 text-center">
                    VCS revision tree completely synchronized. No anomalous builds or suspected commits.
                  </div>
                )}
              </div>

              {/* Action buttons for integrations */}
              {displayAnalysis.severity !== "Healthy" && (
                <div className="mt-6 pt-5 border-t border-zinc-900/60 relative z-10">
                  <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold block mb-3 font-mono">
                    Trigger Outage Integrations
                  </span>
                  <div className="flex flex-wrap gap-3">
                    {/* GitHub button */}
                    {githubTicket ? (
                      <a
                        href={githubTicket.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-medium transition-all"
                      >
                        <GithubIcon className="h-3.5 w-3.5" />
                        <span>{githubTicket.id} Created</span>
                        <ExternalLink className="h-3 w-3 opacity-60" />
                      </a>
                    ) : (
                      <button
                        onClick={() => handleCreateIntegration("github")}
                        disabled={loadingType !== null}
                        className={cn(
                          "inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all disabled:opacity-50",
                          canAccess("github")
                            ? "bg-[#111] hover:bg-white/5 text-zinc-200 border border-white/5 hover:border-white/10"
                            : "bg-[#050505] text-zinc-500 border border-white/5 cursor-not-allowed"
                        )}
                      >
                        {loadingType === "github" ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : !canAccess("github") ? (
                          <Lock className="h-3 w-3 text-zinc-600" />
                        ) : (
                          <GithubIcon className="h-3.5 w-3.5" />
                        )}
                        <span>Create GitHub Issue</span>
                        {!canAccess("github") && (
                          <span className="text-[8px] px-1 py-0.5 rounded bg-violet-500/10 text-violet-400 border border-violet-500/20 font-bold">{getMinPlan("github")}</span>
                        )}
                      </button>
                    )}

                    {/* Jira button */}
                    {jiraTicket ? (
                      <a
                        href={jiraTicket.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-medium transition-all"
                      >
                        <Layers className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Jira Ticket {jiraTicket.id}</span>
                        <ExternalLink className="h-3 w-3 opacity-60" />
                      </a>
                    ) : (
                      <button
                        onClick={() => handleCreateIntegration("jira")}
                        disabled={loadingType !== null}
                        className={cn(
                          "inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all disabled:opacity-50",
                          canAccess("jira")
                            ? "bg-[#111] hover:bg-white/5 text-zinc-200 border border-white/5 hover:border-white/10"
                            : "bg-[#050505] text-zinc-500 border border-white/5 cursor-not-allowed"
                        )}
                      >
                        {loadingType === "jira" ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : !canAccess("jira") ? (
                          <Lock className="h-3 w-3 text-zinc-600" />
                        ) : (
                          <Layers className="h-3.5 w-3.5 text-zinc-400" />
                        )}
                        <span>Create Jira Ticket</span>
                        {!canAccess("jira") && (
                          <span className="text-[8px] px-1 py-0.5 rounded bg-violet-500/10 text-violet-400 border border-violet-500/20 font-bold">{getMinPlan("jira")}</span>
                        )}
                      </button>
                    )}

                    {/* Slack button */}
                    {slackAlert ? (
                      <a
                        href={slackAlert.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-medium transition-all"
                      >
                        <SlackIcon className="h-3.5 w-3.5" />
                        <span>Slack Alert Sent</span>
                        <ExternalLink className="h-3 w-3 opacity-60" />
                      </a>
                    ) : (
                      <button
                        onClick={() => handleCreateIntegration("slack")}
                        disabled={loadingType !== null}
                        className={cn(
                          "inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all disabled:opacity-50",
                          canAccess("slack")
                            ? "bg-[#111] hover:bg-white/5 text-zinc-200 border border-white/5 hover:border-white/10"
                            : "bg-[#050505] text-zinc-500 border border-white/5 cursor-not-allowed"
                        )}
                      >
                        {loadingType === "slack" ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : !canAccess("slack") ? (
                          <Lock className="h-3 w-3 text-zinc-600" />
                        ) : (
                          <SlackIcon className="h-3.5 w-3.5" />
                        )}
                        <span>Send Slack Alert</span>
                        {!canAccess("slack") && (
                          <span className="text-[8px] px-1 py-0.5 rounded bg-violet-500/10 text-violet-400 border border-violet-500/20 font-bold">{getMinPlan("slack")}</span>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              )}
              
              {/* Re-run Button */}
              <div className="mt-8 flex justify-end relative z-10 border-t border-white/5 pt-6">
                <button
                  onClick={async () => {
                    setLocalAiAnalysis(null);
                    const result = await runDiagnostics();
                    if (result) setLocalAiAnalysis(result);
                    // trigger re-animation by resetting states
                    setHasDiagnosed(false);
                    setTimeout(() => setHasDiagnosed(true), 100);
                  }}
                  disabled={isDiagnosing || !canAccess("ai_diagnostics")}
                  className="px-5 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-200 font-bold text-xs transition-all disabled:opacity-50 flex items-center space-x-2 border border-white/10"
                >
                  {isDiagnosing ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="w-3.5 h-3.5" />
                  )}
                  <span>Re-run AI Diagnosis</span>
                </button>
              </div>

              </div>
              </>
            )}
          </div>

        {/* Grouping Cluster Cards */}
        <div className="space-y-5 mt-8">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-semibold text-zinc-400 flex items-center space-x-2">
                <Layers className="h-4 w-4 text-cyan-400" />
                <span className="tracking-widest uppercase">Error Clustering Rollups</span>
              </span>
              <span className="text-[10px] text-cyan-400/80 font-mono bg-cyan-500/10 px-2 py-1 rounded-full border border-cyan-500/20">
                {displayAnalysis.groupings?.length || 0} groups isolated
              </span>
            </div>

            {displayAnalysis.severity !== "Healthy" ? (
              <div className="space-y-4">
                {displayAnalysis.groupings?.map((group: any, idx: number) => (
                  <div 
                    key={idx}
                    className="bg-black/60 backdrop-blur-xl rounded-2xl border border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.5)] p-5 relative overflow-hidden transition-all hover:border-white/20 hover:shadow-[0_0_40px_rgba(139,92,246,0.15)] group hover:-translate-y-0.5 duration-300"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-white/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                    <div className="flex items-center justify-between mb-3 relative z-10">
                      <h4 className="text-sm font-bold text-white truncate pr-4 max-w-[80%] font-sans">
                        {group.title}
                      </h4>
                      <span className="px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/25 text-[10px] font-extrabold font-mono shadow-[0_0_15px_rgba(244,63,94,0.2)]">
                        {group.count} events
                      </span>
                    </div>
                    
                    <div className="font-mono text-[10px] text-zinc-400 bg-black/80 p-3 rounded-xl border border-white/5 select-all overflow-x-auto whitespace-nowrap relative z-10">
                      {group.sample}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-[#0a0a0a] shadow-2xl rounded-xl border border-white/5 p-8 text-center text-zinc-500 space-y-2 relative overflow-hidden">
                <div className="absolute inset-0 bg-[#050505] bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_14px] pointer-events-none" />
                <div className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400 mx-auto">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div className="relative z-10 text-xs font-semibold text-zinc-300">All Telemetry Ingest Nominal</div>
                <p className="relative z-10 text-[10px] text-zinc-500 max-w-[200px] mx-auto leading-normal">
                  PulsePilot cluster patterns show no anomalous distributions or crash spikes.
                </p>
              </div>
            )}
        </div>
      </div>
    </div>
  );
}
