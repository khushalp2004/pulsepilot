"use client";

import React, { useEffect } from "react";
import Sidebar from "./Sidebar";
import AIChat from "./AIChat";
import { useSimulation } from "@/context/SimulationContext";
import { useAuth } from "@/context/AuthContext";
import { Cpu, Activity } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const { stats, scenario, setScenario } = useSimulation();
  const { user, loading } = useAuth();
  
  const pathname = usePathname();
  const router = useRouter();

  // Route Guard: Redirect to /login if unauthenticated
  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  const getPageTitle = () => {
    if (pathname === "/dashboard") return "Telemetry Dashboard";
    if (pathname === "/incidents") return "AI Diagnostics Console";
    if (pathname === "/settings") return "System Settings";
    if (pathname === "/test-app") return "Telemetry Playground";
    return "Workspace";
  };

  const getStatusColor = () => {
    switch (stats.status) {
      case "Critical":
        return "text-rose-500 border-rose-500/20 bg-rose-500/10";
      case "Warning":
        return "text-amber-500 border-amber-500/20 bg-amber-500/10";
      default:
        return "text-emerald-500 border-emerald-500/20 bg-emerald-500/10";
    }
  };

  // Render gate loader
  if (loading || !user) {
    return (
      <div className="h-screen w-screen bg-black flex items-center justify-center font-mono text-[11px] text-zinc-500 select-none">
        <div className="flex flex-col items-center space-y-4">
          <Activity className="h-5 w-5 text-zinc-400 animate-pulse" />
          <span className="uppercase tracking-widest">Securing workspace gateway...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen bg-black text-zinc-100 selection:bg-zinc-800 selection:text-white overflow-hidden font-sans">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Workspace Frame */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Subtle grid background for the entire workspace main area */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
        
        {/* Workspace Top Header */}
        <header className="h-14 border-b border-white/5 bg-[#050505]/80 backdrop-blur-xl px-6 flex items-center justify-between shrink-0 select-none z-10 sticky top-0">
          <div className="flex items-center space-x-3">
            <span className="text-[13px] font-semibold text-white tracking-tight">{getPageTitle()}</span>
            <div className="h-3.5 w-px bg-white/10" />
            <div className={`flex items-center space-x-1.5 rounded border px-2 py-0.5 text-[9px] font-mono uppercase tracking-widest ${getStatusColor()}`}>
              <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
              <span>{stats.status}</span>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {scenario !== "HEALTHY" && (
              <button
                onClick={() => setScenario("HEALTHY")}
                className="flex items-center space-x-1.5 rounded-[4px] border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-white transition-all hover:bg-white/10 active:scale-95 cursor-pointer"
              >
                <Cpu className="h-3 w-3" />
                <span>Resolve Outage</span>
              </button>
            )}
            
            <Link 
              href="/" 
              className="text-[11px] font-medium text-zinc-400 hover:text-white transition-colors px-2 py-1"
            >
              Exit Workspace
            </Link>
          </div>
        </header>

        {/* Workspace Views Main Viewport */}
        <main className="flex-1 overflow-y-auto min-w-0 relative z-0 p-6 md:p-8 lg:p-10">
          <div className="mx-auto w-full max-w-[1600px]">
            {children}
          </div>
        </main>
      </div>

      {/* Floating AI Copilot assistant */}
      <AIChat />
    </div>
  );
}
