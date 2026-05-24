"use client";

import React, { useState } from "react";
import WorkspaceLayout from "@/components/WorkspaceLayout";
import { Database, Sliders } from "lucide-react";
import { useSimulation } from "@/context/SimulationContext";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/layout/PageHeader";
import { DashboardSection } from "@/components/layout/DashboardSection";
import { Card } from "@/components/layout/Card";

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
      <div className="w-full space-y-12 font-sans animate-fadeIn relative z-10">
        
        <PageHeader 
          icon={Sliders}
          title="System Diagnostics"
          description="Configure telemetry thresholds and check database connection health."
        />

        <div className="space-y-8 animate-fadeIn">
          {/* Database integration status */}
          <DashboardSection title="Connection Health">
            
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
          </DashboardSection>

          {/* Scaling parameters */}
          <DashboardSection title="Ingestion & Data Policy">
            <Card className="space-y-6">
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
            </Card>
          </DashboardSection>
        </div>

      </div>
    </WorkspaceLayout>
  );
}
