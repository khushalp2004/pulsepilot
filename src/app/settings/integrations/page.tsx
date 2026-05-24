"use client";

import React, { useState } from "react";
import WorkspaceLayout from "@/components/WorkspaceLayout";
import AlertsHub from "@/components/AlertsHub";
import { BookOpen, Activity, AlertOctagon, Copy, CheckCircle2 } from "lucide-react";
import { useSimulation } from "@/context/SimulationContext";
import { PageHeader } from "@/components/layout/PageHeader";
import { DashboardSection } from "@/components/layout/DashboardSection";
import { Card } from "@/components/layout/Card";

export default function IntegrationsSettings() {
  const { activeProject } = useSimulation();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const getWebhookUrl = (provider: "datadog" | "sentry") => {
    if (typeof window === "undefined") return "";
    const base = window.location.origin;
    const projectId = activeProject?.id || "your-project-id";
    const apiKey = activeProject?.api_key || "your-api-key";
    return `${base}/api/ingest/${provider}?projectId=${projectId}&apiKey=${apiKey}`;
  };

  return (
    <WorkspaceLayout>
      <div className="w-full space-y-12 font-sans animate-fadeIn relative z-10">
        
        <PageHeader 
          icon={Activity}
          title="Integrations & Webhooks"
          description="Connect your source code repositories, link notification dispatchers, and configure external telemetry ingestion pipelines."
        />

        {/* Alerts Hub component already redesigned inside itself */}
        <div className="animate-fadeIn">
          <DashboardSection title="Outgoing Dispatch & Alert Policies">
            <AlertsHub />
          </DashboardSection>
        </div>

        {/* Integration Guide Content */}
        <div className="space-y-8 animate-fadeIn pt-4">
          <DashboardSection 
            title="Inbound Telemetry Ingestion" 
            description="When external diagnostic tools detect anomalies, they forward JSON payloads to your project's autonomous webhooks, instantly triggering PulsePilot's AI diagnostic and mitigation workflows."
          >

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Datadog Guide */}
            <Card noPadding className="hover:border-emerald-500/30">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-emerald-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
              
              <div className="p-6 border-b border-white/5 relative z-10 flex items-center justify-between bg-black/40 backdrop-blur-md">
                <div className="flex items-center space-x-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0a0a0a] border border-white/10 shadow-inner">
                    <Activity className="h-5 w-5 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white tracking-tight">Datadog Webhooks</h3>
                    <p className="text-[10px] text-zinc-500 font-mono mt-0.5">Application Performance Monitoring</p>
                  </div>
                </div>
                <span className="px-2 py-1 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[9px] font-bold font-mono tracking-wider uppercase">Active Listener</span>
              </div>
              
              <div className="p-6 space-y-6 relative z-10 bg-[#050505]/50">
                {/* Endpoint Setup */}
                <div className="space-y-2">
                  <h4 className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-widest flex items-center space-x-2">
                    <span className="text-emerald-500">POST</span>
                    <span>Ingestion Endpoint</span>
                  </h4>
                  <div className="flex items-center justify-between rounded-lg border border-white/10 bg-black px-4 py-3 shadow-inner group/copy">
                    <code className="text-xs font-mono text-zinc-300 truncate mr-4 tracking-tight group-hover/copy:text-emerald-200 transition-colors">
                      {getWebhookUrl("datadog")}
                    </code>
                    <button 
                      onClick={() => handleCopy(getWebhookUrl("datadog"), "dd")}
                      className="shrink-0 flex items-center justify-center h-8 w-8 rounded-md bg-white/5 hover:bg-emerald-500/20 hover:text-emerald-400 transition-all border border-transparent hover:border-emerald-500/30 text-zinc-400"
                    >
                      {copiedKey === "dd" ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Instructions */}
                <div className="space-y-3">
                  <h4 className="text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-widest mb-1">Configuration Steps</h4>
                  <div className="space-y-2.5">
                    {[
                      "Navigate to Integrations > Webhooks > New Webhook in Datadog.",
                      "Set Name to PulsePilot and paste the Endpoint URL above.",
                      "Ensure Payload format is set to JSON.",
                      "Add @webhook-PulsePilot to your Datadog Monitors to route alerts."
                    ].map((step, idx) => (
                      <div key={idx} className="flex items-start space-x-3 p-2.5 rounded-lg border border-white/[0.02] bg-white/[0.01] hover:bg-white/[0.03] transition-colors">
                        <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-zinc-900 border border-white/10 text-[10px] font-mono font-bold text-zinc-400 mt-0.5">
                          {idx + 1}
                        </div>
                        <p className="text-xs text-zinc-300 leading-relaxed font-medium">{step}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>

            {/* Sentry Guide */}
            <Card noPadding className="hover:border-rose-500/30">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-rose-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
              
              <div className="p-6 border-b border-white/5 relative z-10 flex items-center justify-between bg-black/40 backdrop-blur-md">
                <div className="flex items-center space-x-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0a0a0a] border border-white/10 shadow-inner">
                    <AlertOctagon className="h-5 w-5 text-rose-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white tracking-tight">Sentry Webhooks</h3>
                    <p className="text-[10px] text-zinc-500 font-mono mt-0.5">Error Tracking & Diagnostics</p>
                  </div>
                </div>
                <span className="px-2 py-1 rounded bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[9px] font-bold font-mono tracking-wider uppercase">Active Listener</span>
              </div>
              
              <div className="p-6 space-y-6 relative z-10 bg-[#050505]/50">
                {/* Endpoint Setup */}
                <div className="space-y-2">
                  <h4 className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-widest flex items-center space-x-2">
                    <span className="text-rose-500">POST</span>
                    <span>Ingestion Endpoint</span>
                  </h4>
                  <div className="flex items-center justify-between rounded-lg border border-white/10 bg-black px-4 py-3 shadow-inner group/copy">
                    <code className="text-xs font-mono text-zinc-300 truncate mr-4 tracking-tight group-hover/copy:text-rose-200 transition-colors">
                      {getWebhookUrl("sentry")}
                    </code>
                    <button 
                      onClick={() => handleCopy(getWebhookUrl("sentry"), "sentry")}
                      className="shrink-0 flex items-center justify-center h-8 w-8 rounded-md bg-white/5 hover:bg-rose-500/20 hover:text-rose-400 transition-all border border-transparent hover:border-rose-500/30 text-zinc-400"
                    >
                      {copiedKey === "sentry" ? <CheckCircle2 className="h-4 w-4 text-rose-400" /> : <Copy className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Instructions */}
                <div className="space-y-3">
                  <h4 className="text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-widest mb-1">Configuration Steps</h4>
                  <div className="space-y-2.5">
                    {[
                      "Navigate to Settings > Integrations > Webhooks in Sentry.",
                      "Add to your target Project and paste the Endpoint URL.",
                      "Enable 'Trigger on new issues' in the webhook settings.",
                      "Save to start routing exceptions autonomously."
                    ].map((step, idx) => (
                      <div key={idx} className="flex items-start space-x-3 p-2.5 rounded-lg border border-white/[0.02] bg-white/[0.01] hover:bg-white/[0.03] transition-colors">
                        <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-zinc-900 border border-white/10 text-[10px] font-mono font-bold text-zinc-400 mt-0.5">
                          {idx + 1}
                        </div>
                        <p className="text-xs text-zinc-300 leading-relaxed font-medium">{step}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>

          </div>
        </DashboardSection>
        </div>
      </div>
    </WorkspaceLayout>
  );
}
