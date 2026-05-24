"use client";

import React from "react";
import { useSimulation } from "@/context/SimulationContext";
import { Activity, ShieldAlert, Cpu } from "lucide-react";

export default function Navbar() {
  const { stats, scenario, setScenario, isLiveMode } = useSimulation();

  const getStatusConfig = () => {
    switch (stats.status) {
      case "Critical":
        return {
          color: "text-rose-400 bg-rose-500/10 border-rose-500/30",
          dotColor: "bg-rose-500 shadow-[0_0_10px_#f43f5e]",
          text: "Critical Incident",
        };
      case "Warning":
        return {
          color: "text-amber-400 bg-amber-500/10 border-amber-500/30",
          dotColor: "bg-amber-500 shadow-[0_0_10px_#f59e0b]",
          text: `Warning: ${scenario === "CHECKOUT_SPIKE" ? "Checkout API" : "Auth Latency"}`,
        };
      default:
        return {
          color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
          dotColor: "bg-emerald-500 shadow-[0_0_10px_#10b981]",
          text: "System Nominal",
        };
    }
  };

  const status = getStatusConfig();

  const handleScrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-zinc-800/60 bg-zinc-950/60 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo Section */}
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          <div className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-cyan-500 p-[1px] shadow-[0_0_15px_rgba(139,92,246,0.3)]">
            <div className="flex h-full w-full items-center justify-center rounded-[7px] bg-zinc-950">
              <Activity className="h-5 w-5 text-violet-400 animate-pulse" />
            </div>
          </div>
          <span className="bg-gradient-to-r from-zinc-50 via-zinc-100 to-zinc-400 bg-clip-text text-lg font-bold tracking-tight text-transparent">
            PulsePilot<span className="text-violet-400">.AI</span>
          </span>
        </div>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-zinc-400">
          <button 
            onClick={() => handleScrollTo("hero")} 
            className="transition-colors hover:text-zinc-100 cursor-pointer"
          >
            Home
          </button>
          <button 
            onClick={() => handleScrollTo("dashboard")} 
            className="transition-colors hover:text-zinc-100 cursor-pointer"
          >
            Telemetry Dashboard
          </button>
          <button 
            onClick={() => handleScrollTo("features")} 
            className="transition-colors hover:text-zinc-100 cursor-pointer"
          >
            Platform Features
          </button>
          <a 
            href="https://github.com" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="transition-colors hover:text-zinc-100"
          >
            Docs
          </a>
        </nav>

        {/* Right Status Badge */}
        <div className="flex items-center space-x-3">
          {isLiveMode ? (
            <div className="hidden sm:flex items-center space-x-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/5 px-2.5 py-1 text-[10px] font-semibold text-emerald-400 select-none">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Supabase Connected</span>
            </div>
          ) : (
            <div className="hidden sm:flex items-center space-x-1.5 rounded-full border border-zinc-800 bg-zinc-900/40 px-2.5 py-1 text-[10px] font-semibold text-zinc-500 select-none" title="Fallback client memory driver. To connect a live DB, add Supabase keys to env files.">
              <span className="h-1.5 w-1.5 rounded-full bg-zinc-600" />
              <span>Local Driver Mode</span>
            </div>
          )}

          {scenario !== "HEALTHY" && (
            <button
              onClick={() => setScenario("HEALTHY")}
              className="hidden lg:flex items-center space-x-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-300 transition-all hover:bg-violet-500/20 active:scale-95 cursor-pointer"
            >
              <Cpu className="h-3.5 w-3.5" />
              <span>Quick Resolve</span>
            </button>
          )}

          <div
            className={`flex items-center space-x-2 rounded-full border px-3.5 py-1 text-xs font-semibold select-none transition-all duration-500 ${status.color}`}
          >
            <span className={`h-2 w-2 rounded-full ${status.dotColor}`} />
            <span>{status.text}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
