"use client";

import React from "react";
import AIAnalysis from "@/components/AIAnalysis";
import Timeline from "@/components/Timeline";
import WorkspaceLayout from "@/components/WorkspaceLayout";
import { ShieldAlert, Activity } from "lucide-react";

export default function IncidentsPage() {
  return (
    <WorkspaceLayout>
      <div className="min-h-screen relative overflow-hidden bg-[#050505]">
        {/* Animated grid background */}
        <div className="absolute inset-0 bg-[#050505] bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
        <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-violet-500 opacity-20 blur-[100px]" />

        <div className="relative z-10 max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-8">
          
          {/* Dashboard Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
            <div className="space-y-1">
              <div className="flex items-center space-x-3 mb-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 border border-violet-500/20 shadow-[0_0_15px_rgba(139,92,246,0.15)]">
                  <ShieldAlert className="h-5 w-5 text-violet-400" />
                </div>
                <h1 className="text-3xl font-bold tracking-tight text-white font-sans">Incident Command Center</h1>
              </div>
              <p className="text-sm text-zinc-400 max-w-xl">
                Real-time autonomous diagnostic telemetry and incident timeline clustering.
              </p>
            </div>
            <div className="flex items-center space-x-2 bg-[#0a0a0a] border border-white/5 px-3 py-1.5 rounded-lg shadow-inner">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-[10px] font-mono font-bold text-emerald-400 tracking-widest uppercase">System Online</span>
            </div>
          </div>

          {/* 2-Column Grid Architecture */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Column: AI Diagnostics (Takes 8 cols) */}
            <div className="lg:col-span-8 space-y-6">
              <AIAnalysis />
            </div>

            {/* Right Column: Telemetry Feed (Takes 4 cols) */}
            <div className="lg:col-span-4 sticky top-8">
              <div className="bg-[#0a0a0a]/80 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl p-6 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-white/[0.03] to-transparent pointer-events-none" />
                <div className="flex items-center space-x-2.5 mb-6 relative z-10 border-b border-white/10 pb-4">
                  <Activity className="h-4 w-4 text-cyan-400" />
                  <h3 className="text-sm font-bold text-white uppercase tracking-widest font-mono">Telemetry Feed</h3>
                </div>
                <Timeline />
              </div>
            </div>

          </div>
        </div>
      </div>
    </WorkspaceLayout>
  );
}
