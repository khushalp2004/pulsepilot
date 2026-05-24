"use client";

import React, { useState } from "react";
import WorkspaceLayout from "@/components/WorkspaceLayout";
import { Database, Sliders } from "lucide-react";
import { useSimulation } from "@/context/SimulationContext";
import { cn } from "@/lib/utils";

export default function DiagnosticsSettings() {
  const { dbStatus } = useSimulation();
  const [batchSize, setBatchSize] = useState(100);
  const [retentionDays, setRetentionDays] = useState(30);

  const getStatusConfig = () => {
    if (dbStatus === "connected") {
      return {
        title: "Database Active",
        desc: "Telemetry cluster is fully synchronized and receiving live ingress data.",
        color: "text-emerald-400 border-emerald-500/30 bg-emerald-500/5",
        dot: "bg-emerald-500 shadow-[0_0_8px_#10b981]"
      };
    }
    return {
      title: "Offline Storage",
      desc: "Cloud database is disconnected. Operating in local sandbox mode.",
      color: "text-amber-400 border-amber-500/30 bg-amber-500/5",
      dot: "bg-amber-500 shadow-[0_0_8px_#f59e0b]"
    };
  };

  const status = getStatusConfig();

  return (
    <WorkspaceLayout>
      <div className="mx-auto max-w-7xl px-6 lg:px-8 py-10 space-y-12 font-sans animate-fadeIn">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-900">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <Sliders className="h-5 w-5 text-violet-400" />
              <h1 className="text-2xl font-bold tracking-tight text-zinc-100 font-mono">System Diagnostics</h1>
            </div>
            <p className="text-xs text-zinc-400">
              Configure telemetry thresholds and check database connection health.
            </p>
          </div>
        </div>

        <div className="space-y-8 animate-fadeIn">
          {/* Database integration status */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-zinc-200 font-mono uppercase tracking-wider flex items-center gap-1.5">
              <Database className="h-4 w-4 text-violet-400" /> Connection Health
            </h2>
            
            <div className={cn("glass-panel rounded-xl border p-5 space-y-3", status.color)}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className={cn("h-2.5 w-2.5 rounded-full animate-pulse", status.dot)} />
                  <span className="text-xs font-bold font-mono text-zinc-100">{status.title}</span>
                </div>
                <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest bg-zinc-900/60 border border-zinc-800 px-2 py-0.5 rounded">
                  Edge Ingress
                </span>
              </div>
              
              <p className="text-xs text-zinc-300 leading-relaxed font-sans">
                {status.desc}
              </p>
            </div>
          </div>

          {/* Scaling parameters */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-zinc-200 font-mono uppercase tracking-wider flex items-center gap-1.5">
              <Sliders className="h-4 w-4 text-violet-400" /> Ingestion & Data Policy
            </h2>

            <div className="glass-panel border border-zinc-900 bg-zinc-950/20 rounded-xl p-5 space-y-6">
              {/* Batch count slider */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-zinc-300 font-semibold">Bulk Ingest Buffer Limit</span>
                  <span className="text-violet-400 font-bold">{batchSize} logs/batch</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="250"
                  step="10"
                  value={batchSize}
                  onChange={(e) => setBatchSize(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-violet-500"
                />
                <p className="text-[10px] text-zinc-500 leading-normal font-sans">
                  Controls buffer count thresholds before writing batch operations to save database query capacity.
                </p>
              </div>

              {/* Data Retention policy */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-zinc-300 font-semibold">Data Retention Policy</span>
                  <span className="text-violet-400 font-bold">{retentionDays} Days</span>
                </div>
                <input
                  type="range"
                  min="7"
                  max="90"
                  step="7"
                  value={retentionDays}
                  onChange={(e) => setRetentionDays(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-violet-500"
                />
                <p className="text-[10px] text-zinc-500 leading-normal font-sans">
                  Purges logs automatically after threshold days to minimize indexing payload size on server storage.
                </p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </WorkspaceLayout>
  );
}
