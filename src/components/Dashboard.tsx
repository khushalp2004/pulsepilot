"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useSimulation, ScenarioType, LogEntry } from "@/context/SimulationContext";
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid 
} from "recharts";
import { 
  Clock, Gauge, ShieldAlert, Activity, Search, RefreshCw, Database, 
  Cpu, Zap, Shield, Play, Building2, FolderOpen, Plus 
} from "lucide-react";
import { cn } from "@/lib/utils";
import { clusterLogs, LogCluster } from "@/lib/logClustered";

export default function Dashboard() {
  const { 
    scenario, setScenario, logs, chartData, stats, activeProject, activeOrg 
  } = useSimulation();

  const [mounted, setMounted] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "SUCCESS" | "ERROR">("ALL");
  const [consoleViewMode, setConsoleViewMode] = useState<"RAW" | "CLUSTERED">("RAW");

  useEffect(() => {
    setMounted(true);
  }, []);

  // Filtered Logs
  const filteredLogs = logs.filter((log) => {
    const matchesSearch = 
      log.path.toLowerCase().includes(searchTerm.toLowerCase()) || 
      log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.service.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = 
      statusFilter === "ALL" ||
      (statusFilter === "SUCCESS" && log.statusCode < 400) ||
      (statusFilter === "ERROR" && log.statusCode >= 400);

    return matchesSearch && matchesStatus;
  });

  // Helper colors for status
  const getStatusBorderColor = () => {
    switch (stats.status) {
      case "Critical": return "border-rose-500/30 shadow-[0_0_25px_rgba(244,63,94,0.15)]";
      case "Warning": return "border-amber-500/30 shadow-[0_0_25px_rgba(245,158,11,0.15)]";
      default: return "border-zinc-800 shadow-md";
    }
  };

  const getMetricColor = (metric: "latency" | "error" | "incidents") => {
    if (metric === "latency") {
      if (scenario === "DB_POOL_EXHAUSTED") return "text-rose-400";
      if (scenario === "CHECKOUT_SPIKE") return "text-amber-400";
      if (scenario === "AUTH_LATENCY") return "text-yellow-400";
      return "text-cyan-400";
    }
    if (metric === "error") {
      return stats.errorRate !== "0.04%" ? "text-rose-400" : "text-emerald-400";
    }
    if (metric === "incidents") {
      return stats.activeIncidents > 0 ? "text-rose-400 animate-pulse" : "text-zinc-400";
    }
    return "text-zinc-100";
  };

  if (!activeOrg) {
    return (
      <section id="dashboard" className="py-24 bg-zinc-950/60 border-t border-zinc-900 min-h-[500px] flex items-center justify-center">
        <div className="mx-auto max-w-lg px-6 text-center space-y-6 animate-fadeIn">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-600/10 border border-purple-500/20 text-purple-400 shadow-[0_0_20px_rgba(139,92,246,0.1)] animate-pulse">
            <Building2 className="h-6 w-6" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold tracking-tight text-zinc-100 font-mono">Create Organization Workspace</h2>
            <p className="text-xs text-zinc-400 leading-relaxed font-sans max-w-sm mx-auto">
              PulsePilot is running dynamically! Start monitoring by creating your first organization workspace. Use the switcher at the top of the Sidebar or navigate to System Settings.
            </p>
          </div>
          <div className="pt-2">
            <Link 
              href="/settings?tab=org"
              className="inline-flex items-center space-x-2 rounded-lg bg-violet-600 hover:bg-violet-700 px-4 py-2 text-xs font-bold text-white transition-all cursor-pointer shadow-lg shadow-violet-950/20"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Workspace Administration</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (!activeProject) {
    return (
      <section id="dashboard" className="py-24 bg-zinc-950/60 border-t border-zinc-900 min-h-[500px] flex items-center justify-center">
        <div className="mx-auto max-w-lg px-6 text-center space-y-6 animate-fadeIn">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-600/10 border border-purple-500/20 text-purple-400 shadow-[0_0_20px_rgba(139,92,246,0.1)]">
            <FolderOpen className="h-6 w-6" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold tracking-tight text-zinc-100 font-mono">Create Telemetry Project</h2>
            <p className="text-xs text-zinc-400 leading-relaxed font-sans max-w-sm mx-auto">
              Organization **{activeOrg.name}** is selected. Now create your first telemetry target project in the Sidebar switcher or the System Settings page to generate API Keys.
            </p>
          </div>
          <div className="pt-2">
            <Link 
              href="/settings"
              className="inline-flex items-center space-x-2 rounded-lg bg-violet-600 hover:bg-violet-700 px-4 py-2 text-xs font-bold text-white transition-all cursor-pointer shadow-lg shadow-violet-950/20"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Telemetry Project</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="dashboard" className="animate-fadeIn py-10">
      <div className="mx-auto max-w-7xl px-6 lg:px-8 space-y-12 font-sans">
        
        {/* Header Title */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-zinc-100">Telemetry Workspace</h2>
            <p className="text-zinc-500 text-sm mt-1">Real-time HTTP requests log streams and API response analytics.</p>
          </div>
          
          {/* Simulator Toggle Control Panel */}
          <div className="bg-[#050505] border border-white/10 shadow-2xl rounded-xl p-2.5 flex flex-wrap gap-2 items-center">
            <span className="text-[11px] uppercase tracking-widest font-mono text-zinc-500 px-2 flex items-center space-x-1.5 font-bold">
              <Zap className="h-3.5 w-3.5 text-white" />
              <span>Simulator Node:</span>
            </span>
            <div className="flex flex-wrap gap-1">
              <button
                onClick={() => setScenario("HEALTHY")}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-[11px] font-mono font-semibold transition-all cursor-pointer border",
                  scenario === "HEALTHY" 
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/40 shadow-[0_0_15px_rgba(16,185,129,0.1)]" 
                    : "bg-white/5 text-zinc-400 border-transparent hover:bg-white/10 hover:text-white"
                )}
              >
                Healthy Base
              </button>
              <button
                onClick={() => setScenario("DB_POOL_EXHAUSTED")}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-[11px] font-mono font-semibold transition-all cursor-pointer border",
                  scenario === "DB_POOL_EXHAUSTED" 
                    ? "bg-rose-500/10 text-rose-400 border-rose-500/40 shadow-[0_0_15px_rgba(244,63,94,0.1)]" 
                    : "bg-white/5 text-zinc-400 border-transparent hover:bg-rose-500/10 hover:text-rose-400"
                )}
              >
                💥 DB Pool Exhaustion
              </button>
              <button
                onClick={() => setScenario("CHECKOUT_SPIKE")}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-[11px] font-mono font-semibold transition-all cursor-pointer border",
                  scenario === "CHECKOUT_SPIKE" 
                    ? "bg-amber-500/10 text-amber-400 border-amber-500/40 shadow-[0_0_15px_rgba(245,158,11,0.1)]" 
                    : "bg-white/5 text-zinc-400 border-transparent hover:bg-amber-500/10 hover:text-amber-400"
                )}
              >
                ⚠️ Checkout API Spike
              </button>
              <button
                onClick={() => setScenario("AUTH_LATENCY")}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-[11px] font-mono font-semibold transition-all cursor-pointer border",
                  scenario === "AUTH_LATENCY" 
                    ? "bg-yellow-500/10 text-yellow-400 border-yellow-500/40 shadow-[0_0_15px_rgba(234,179,8,0.1)]" 
                    : "bg-white/5 text-zinc-400 border-transparent hover:bg-yellow-500/10 hover:text-yellow-400"
                )}
              >
                🔑 Auth Cache Lag
              </button>
            </div>
          </div>
        </div>

        {/* Telemetry Metrics Panel Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1: API Uptime */}
          <div className="bg-[#0a0a0a] rounded-xl p-5 border border-white/5 shadow-2xl relative overflow-hidden group hover:border-white/20 transition-all">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white/[0.03] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="flex justify-between items-center text-zinc-400 relative z-10">
              <span className="text-[10px] font-mono tracking-widest font-bold uppercase text-zinc-500">API Uptime</span>
              <Clock className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-4 flex items-baseline justify-between relative z-10">
              <span className="text-3xl font-bold tracking-tighter text-white font-mono">{stats.uptime}</span>
              <span className="text-[10px] text-zinc-500 font-mono">Last 30d</span>
            </div>
            <div className="mt-3 h-1 w-full bg-[#111] rounded-full overflow-hidden relative z-10">
              <div 
                className={cn(
                  "h-full rounded-full transition-all duration-1000",
                  scenario === "HEALTHY" ? "bg-emerald-500 shadow-[0_0_10px_#10b981]" : "bg-rose-500 shadow-[0_0_10px_#f43f5e]"
                )} 
                style={{ width: scenario === "HEALTHY" ? "99.99%" : "98.42%" }} 
              />
            </div>
          </div>

          {/* Card 2: Avg Response Time */}
          <div className="bg-[#0a0a0a] rounded-xl p-5 border border-white/5 shadow-2xl relative overflow-hidden group hover:border-white/20 transition-all">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white/[0.03] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="flex justify-between items-center text-zinc-400 relative z-10">
              <span className="text-[10px] font-mono tracking-widest font-bold uppercase text-zinc-500">Avg Latency</span>
              <Gauge className={cn("h-4 w-4", getMetricColor("latency"))} />
            </div>
            <div className="mt-4 flex items-baseline justify-between relative z-10">
              <span className={cn("text-3xl font-bold tracking-tighter transition-colors duration-500 font-mono", getMetricColor("latency"))}>
                {stats.responseTime}ms
              </span>
              <span className="text-[10px] text-zinc-500 font-mono">SLA: &lt;150ms</span>
            </div>
            <div className="mt-2 text-[10px] font-mono text-zinc-600 uppercase relative z-10 tracking-widest">
              {scenario === "HEALTHY" ? "Nominal latency bounds" : "SLA limit exceeded"}
            </div>
          </div>

          {/* Card 3: Error Rate */}
          <div className="bg-[#0a0a0a] rounded-xl p-5 border border-white/5 shadow-2xl relative overflow-hidden group hover:border-white/20 transition-all">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white/[0.03] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="flex justify-between items-center text-zinc-400 relative z-10">
              <span className="text-[10px] font-mono tracking-widest font-bold uppercase text-zinc-500">Error Rate</span>
              <ShieldAlert className={cn("h-4 w-4", getMetricColor("error"))} />
            </div>
            <div className="mt-4 flex items-baseline justify-between relative z-10">
              <span className={cn("text-3xl font-bold tracking-tighter transition-colors duration-500 font-mono", getMetricColor("error"))}>
                {stats.errorRate}
              </span>
              <span className="text-[10px] text-zinc-500 font-mono">SLA: &lt;0.5%</span>
            </div>
            <div className="mt-2 text-[10px] font-mono text-zinc-600 uppercase relative z-10 tracking-widest">
              {stats.errorRate === "0.04%" ? "Within normal limits" : "Errors spiking"}
            </div>
          </div>

          {/* Card 4: Active Incidents */}
          <div className={cn("bg-[#050505] rounded-xl p-5 border transition-all duration-500 relative overflow-hidden", scenario !== "HEALTHY" ? "border-rose-500/50 shadow-[0_0_30px_rgba(244,63,94,0.15)]" : "border-white/5 shadow-2xl")}>
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:14px_14px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />
            <div className="flex justify-between items-center text-zinc-400 relative z-10">
              <span className="text-[10px] font-mono tracking-widest font-bold uppercase text-zinc-500">Active Incidents</span>
              <Activity className={cn("h-4 w-4", getMetricColor("incidents"))} />
            </div>
            <div className="mt-4 flex items-baseline justify-between relative z-10">
              <span className={cn("text-3xl font-bold tracking-tighter transition-colors duration-500 font-mono", getMetricColor("incidents"))}>
                {stats.activeIncidents}
              </span>
              <span className="text-[10px] text-zinc-500 font-mono">Triggered</span>
            </div>
            <div className="mt-2 text-[10px] font-mono text-zinc-600 uppercase relative z-10 tracking-widest">
              {stats.activeIncidents > 0 ? "Requires developer triage" : "No attention required"}
            </div>
          </div>
        </div>

        {/* Dashboard Visualization & Realtime Logs Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Latency Chart */}
          <div className="lg:col-span-7 bg-[#0a0a0a] rounded-xl border border-white/5 shadow-2xl p-5 space-y-6 relative overflow-hidden">
            <div className="absolute inset-0 bg-[#050505] bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_14px] pointer-events-none" />
            <div className="relative z-10 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold tracking-tight text-white">Real-Time Response Latency</h3>
                <p className="text-[11px] text-zinc-500 mt-0.5 font-sans">Telemetry metrics updated dynamically every 2 seconds.</p>
              </div>
              <div className="flex items-center space-x-4 text-xs font-mono">
                <span className="flex items-center space-x-1.5 text-zinc-400">
                  <span className="h-2 w-2 rounded-full bg-violet-400" />
                  <span>Latency (ms)</span>
                </span>
                <span className="flex items-center space-x-1.5 text-zinc-400">
                  <span className="h-2 w-2 rounded-full bg-rose-400" />
                  <span>Error Rate (%)</span>
                </span>
              </div>
            </div>

            <div className="h-[280px] w-full">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="latencyGlow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="errorGlow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#18181b" vertical={false} />
                    <XAxis 
                      dataKey="time" 
                      stroke="#3f3f46" 
                      fontSize={9} 
                      fontFamily="monospace"
                      tickLine={false} 
                    />
                    <YAxis 
                      yAxisId="left"
                      stroke="#8b5cf6" 
                      fontSize={9} 
                      fontFamily="monospace"
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis 
                      yAxisId="right"
                      orientation="right"
                      stroke="#f43f5e" 
                      fontSize={9} 
                      fontFamily="monospace"
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: "#09090b", 
                        borderColor: "#27272a", 
                        borderRadius: "8px",
                        fontSize: "11px",
                        fontFamily: "monospace"
                      }}
                      labelStyle={{ color: "#a1a1aa" }}
                    />
                    <Area 
                      yAxisId="left"
                      type="monotone" 
                      dataKey="latency" 
                      name="Latency"
                      stroke="#8b5cf6" 
                      strokeWidth={2}
                      fillOpacity={1} 
                      fill="url(#latencyGlow)" 
                    />
                    <Area 
                      yAxisId="right"
                      type="monotone" 
                      dataKey="errorRate" 
                      name="Error %"
                      stroke="#f43f5e" 
                      strokeWidth={1.5}
                      fillOpacity={1} 
                      fill="url(#errorGlow)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full bg-zinc-950/20 border border-zinc-900 rounded-lg flex items-center justify-center text-zinc-600 animate-pulse text-xs">
                  Connecting to live chart streamer...
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Console Log Feed */}
          <div className="lg:col-span-5 bg-[#0a0a0a] rounded-xl border border-white/5 shadow-2xl p-5 flex flex-col h-[382px] relative overflow-hidden">
            <div className="absolute inset-0 bg-[#050505] pointer-events-none z-0" />
            
            {/* Header + Search bar */}
            <div className="space-y-4 mb-4 shrink-0 relative z-10">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <h3 className="text-sm font-semibold tracking-tight text-white">Request Console</h3>
                  <div className="flex rounded-md bg-[#111] p-[2px] border border-white/5 text-[9px] font-semibold">
                    <button
                      onClick={() => setConsoleViewMode("RAW")}
                      className={cn(
                        "px-2 py-0.5 rounded transition-all cursor-pointer font-mono",
                        consoleViewMode === "RAW" ? "bg-white/10 text-white" : "text-zinc-500 hover:text-zinc-300"
                      )}
                    >
                      Raw
                    </button>
                    <button
                      onClick={() => setConsoleViewMode("CLUSTERED")}
                      className={cn(
                        "px-2 py-0.5 rounded transition-all cursor-pointer font-mono",
                        consoleViewMode === "CLUSTERED" ? "bg-white/10 text-white" : "text-zinc-500 hover:text-zinc-300"
                      )}
                    >
                      Clusters
                    </button>
                  </div>
                </div>
                <span className="flex items-center space-x-1.5 text-[10px] font-mono text-zinc-500">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-ping" />
                  <span>Streaming Logs</span>
                </span>
              </div>
              
              {/* Controls */}
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-zinc-600" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search logs, paths, status..."
                    className="w-full bg-[#111] border border-white/5 rounded-md pl-8 pr-3 py-1.5 text-xs text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-zinc-500 font-mono transition-colors"
                  />
                </div>
                <div className="flex rounded-md border border-white/5 bg-[#111] p-[3px] text-xs">
                  <button
                    onClick={() => setStatusFilter("ALL")}
                    className={cn(
                      "px-2 py-1 rounded-[4px] text-[10px] font-mono transition-colors cursor-pointer",
                      statusFilter === "ALL" ? "bg-white/10 text-white font-bold" : "text-zinc-500 hover:text-zinc-300"
                    )}
                  >
                    All
                  </button>
                  <button
                    onClick={() => setStatusFilter("SUCCESS")}
                    className={cn(
                      "px-2 py-1 rounded-[4px] text-[10px] font-mono transition-colors cursor-pointer",
                      statusFilter === "SUCCESS" ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold" : "text-zinc-500 hover:text-zinc-300"
                    )}
                  >
                    2xx
                  </button>
                  <button
                    onClick={() => setStatusFilter("ERROR")}
                    className={cn(
                      "px-2 py-1 rounded-[4px] text-[10px] font-mono transition-colors cursor-pointer",
                      statusFilter === "ERROR" ? "bg-rose-500/20 text-rose-400 border border-rose-500/30 font-bold" : "text-zinc-500 hover:text-zinc-300"
                    )}
                  >
                    Failures
                  </button>
                </div>
              </div>
            </div>

            {/* Scrollable list */}
            <div className="flex-1 overflow-y-auto font-mono text-[10px] space-y-2.5 pr-1 relative z-10">
              {filteredLogs.length > 0 ? (
                consoleViewMode === "RAW" ? (
                  filteredLogs.map((log) => {
                    const isErr = log.statusCode >= 400;
                    return (
                      <div 
                        key={log.id} 
                        className={cn(
                          "p-2 rounded-lg border leading-normal transition-all hover:bg-zinc-900/20",
                          isErr 
                            ? "bg-rose-950/5 border-rose-950/50 text-rose-300/90" 
                            : "bg-zinc-900/10 border-zinc-900/50 text-zinc-400"
                        )}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center space-x-2">
                            <span className={cn(
                              "px-1.5 py-0.5 rounded text-[9px] font-extrabold tracking-wide uppercase",
                              log.method === "POST" ? "bg-indigo-950 text-indigo-400" : "bg-teal-950 text-teal-400"
                            )}>
                              {log.method}
                            </span>
                            <span className="text-zinc-300 font-bold select-all">{log.path}</span>
                          </div>
                          <span className={cn(
                            "px-1.5 py-0.5 rounded-full font-bold",
                            isErr ? "bg-rose-500/10 text-rose-400" : "bg-emerald-500/10 text-emerald-400"
                          )}>
                            {log.statusCode}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-zinc-500 text-[9px] mt-1 select-none">
                          <span>Service: <span className="text-zinc-400">{log.service}</span></span>
                          <span>{log.responseTime}ms</span>
                        </div>
                        <div className="mt-1 border-t border-zinc-900/40 pt-1 text-zinc-500 text-[9px]">
                          Message: <span className={cn("font-medium", isErr ? "text-rose-400/80" : "text-zinc-400/80")}>{log.message}</span>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  // Clustered View Mode
                  clusterLogs(filteredLogs).map((cluster, idx) => {
                    const isErr = cluster.statusCode >= 400;
                    return (
                      <div 
                        key={idx} 
                        className={cn(
                          "p-2 rounded-lg border leading-normal transition-all hover:bg-zinc-900/20",
                          isErr 
                            ? "bg-rose-950/5 border-rose-950/50 text-rose-300/90" 
                            : "bg-zinc-900/10 border-zinc-900/50 text-zinc-400"
                        )}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center space-x-2">
                            <span className={cn(
                              "px-1.5 py-0.5 rounded text-[9px] font-extrabold tracking-wide uppercase",
                              cluster.method === "POST" ? "bg-indigo-950 text-indigo-400" : "bg-teal-950 text-teal-400"
                            )}>
                              {cluster.method}
                            </span>
                            <span className="text-zinc-200 font-bold select-all truncate max-w-[200px]" title={cluster.signature}>
                              {cluster.signature}
                            </span>
                          </div>
                          <span className="px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-900 font-bold text-[9px]">
                            {cluster.count} events
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-zinc-500 text-[9px] mt-1 select-none">
                          <span>Service: <span className="text-zinc-400">{cluster.service}</span></span>
                          <span>avg: {cluster.avgResponseTime}ms</span>
                        </div>
                        <div className="mt-1 border-t border-zinc-900/40 pt-1 text-zinc-500 text-[9px] overflow-hidden truncate">
                          Sample: <span className="text-zinc-400">{cluster.sampleMessage}</span>
                        </div>
                      </div>
                    );
                  })
                )
              ) : (
                <div className="h-full flex items-center justify-center text-zinc-600 text-xs">
                  No matching log streams.
                </div>
              )}
            </div>
          </div>
          
        </div>
      </div>
    </section>
  );
}
