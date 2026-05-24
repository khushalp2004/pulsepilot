"use client";

import React from "react";
import { motion } from "framer-motion";
import { useSimulation } from "@/context/SimulationContext";
import { useRouter } from "next/navigation";
import { ArrowRight, Play, Server, Database, ShieldAlert, Cpu, Activity } from "lucide-react";

export default function Hero() {
  const { setScenario } = useSimulation();
  const router = useRouter();

  const handleStartMonitoring = () => {
    router.push("/dashboard");
  };

  const handleTriggerOutage = () => {
    setScenario("DB_POOL_EXHAUSTED");
    router.push("/dashboard");
  };

  return (
    <section id="hero" className="relative overflow-hidden pt-24 pb-20 md:pt-36 md:pb-32 bg-[#000000] selection:bg-zinc-800 selection:text-white">
      {/* Premium Subtle Background Pattern */}
      <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
      </div>

      {/* Subtle top spotlight */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-white opacity-[0.03] blur-[100px] pointer-events-none" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center space-y-8">

          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="inline-flex items-center space-x-2 rounded-full border border-white/10 bg-white/[0.02] px-3 py-1 text-xs font-medium text-zinc-300 backdrop-blur-md shadow-sm"
          >
            <span className="flex h-1.5 w-1.5 rounded-full bg-zinc-300 animate-pulse" />
            <span>PulsePilot 1.0 is now available</span>
            <span className="text-zinc-600 px-1">|</span>
            <a href="#" className="flex items-center text-white hover:text-zinc-300 transition-colors">
              Read the changelog <ArrowRight className="ml-1 h-3 w-3" />
            </a>
          </motion.div>

          {/* Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
            className="text-5xl sm:text-6xl md:text-7xl lg:text-[80px] font-medium tracking-tighter leading-[1.05] text-white max-w-4xl"
          >
            Debug production.
            <br />
            <span className="text-zinc-500">Autonomously.</span>
          </motion.h1>

          {/* Subheading */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
            className="text-lg md:text-xl text-zinc-400 max-w-2xl leading-relaxed font-light"
          >
            The telemetry intelligence platform that clusters logs, traces dependency graphs, and dispatches AI self-healing agents before your users even notice an outage.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
          >
            <button
              onClick={handleStartMonitoring}
              className="group flex w-full sm:w-auto items-center justify-center space-x-2 rounded-md bg-white px-6 py-3 text-sm font-medium text-black transition-all hover:bg-zinc-200 active:scale-[0.98]"
            >
              <span>Deploy PulsePilot</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>

            <button
              onClick={handleTriggerOutage}
              className="flex w-full sm:w-auto items-center justify-center space-x-2 rounded-md border border-white/10 bg-black px-6 py-3 text-sm font-medium text-white transition-all hover:bg-zinc-900 active:scale-[0.98]"
            >
              <Play className="h-4 w-4 text-zinc-400" />
              <span>Interactive Demo</span>
            </button>
          </motion.div>

          {/* Integrations */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="pt-8 text-zinc-500 text-xs flex items-center space-x-6"
          >
            <span className="font-mono">INTEGRATES WITH:</span>
            <div className="flex items-center space-x-6 font-medium text-zinc-400">
              <span className="hover:text-white transition-colors cursor-default">Datadog</span>
              <span className="hover:text-white transition-colors cursor-default">Sentry</span>
              <span className="hover:text-white transition-colors cursor-default">Prometheus</span>
            </div>
          </motion.div>
        </div>

        {/* Dashboard Mockup - Elemental & Grounded */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
          className="relative mt-20 mx-auto max-w-5xl"
        >
          {/* Subtle glow behind the window */}
          <div className="absolute -inset-1 bg-gradient-to-b from-white/10 to-transparent rounded-2xl blur-xl opacity-50" />

          <div className="relative rounded-xl border border-white/10 bg-[#0a0a0a] shadow-[0_0_80px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col md:flex-row">

            {/* Sidebar Mock */}
            <div className="hidden md:block w-56 border-r border-white/5 bg-[#050505] p-4 space-y-6">
              <div className="flex items-center space-x-2">
                <div className="h-5 w-5 rounded bg-white flex items-center justify-center">
                  <div className="h-2 w-2 rounded-full bg-black" />
                </div>
                <span className="text-sm font-medium text-zinc-200">Acme Corp</span>
              </div>

              <div className="space-y-1">
                <div className="text-[10px] font-mono text-zinc-500 mb-2">MONITORING</div>
                <div className="flex items-center space-x-2 text-xs text-white bg-white/10 px-2 py-1.5 rounded">
                  <Activity className="h-3.5 w-3.5" /> <span>Live Telemetry</span>
                </div>
                <div className="flex items-center space-x-2 text-xs text-zinc-500 hover:text-zinc-300 px-2 py-1.5 transition-colors">
                  <Cpu className="h-3.5 w-3.5" /> <span>AI Diagnostics</span>
                </div>
                <div className="flex items-center space-x-2 text-xs text-zinc-500 hover:text-zinc-300 px-2 py-1.5 transition-colors">
                  <Server className="h-3.5 w-3.5" /> <span>Infrastructure</span>
                </div>
              </div>
            </div>

            {/* Main Content Mock */}
            <div className="flex-1 p-0 flex flex-col">
              {/* Header */}
              <div className="h-14 border-b border-white/5 flex items-center justify-between px-6 bg-[#0a0a0a]">
                <div className="flex items-center space-x-3">
                  <div className="flex space-x-1.5">
                    <div className="h-2.5 w-2.5 rounded-full bg-zinc-800" />
                    <div className="h-2.5 w-2.5 rounded-full bg-zinc-800" />
                    <div className="h-2.5 w-2.5 rounded-full bg-zinc-800" />
                  </div>
                  <span className="text-xs font-mono text-zinc-500 pl-4 border-l border-white/10">agent.ts</span>
                </div>
                <div className="flex items-center space-x-2 text-[10px] font-mono text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>STREAMING</span>
                </div>
              </div>

              {/* Code Area */}
              <div className="p-6 font-mono text-[13px] leading-loose text-zinc-300 overflow-x-auto bg-[#0a0a0a]">
                <div className="text-zinc-600 mb-4">{"// Autonomous Self-Healing Agent Configuration"}</div>
                <div><span className="text-blue-400">import</span> {"{"} PulsePilot {"}"} <span className="text-blue-400">from</span> <span className="text-orange-300">'@pulsepilot/sdk'</span>;</div>
                <br />
                <div><span className="text-blue-400">const</span> agent = <span className="text-blue-400">new</span> <span className="text-emerald-300">PulsePilot</span>({"{"}</div>
                <div className="pl-6 text-zinc-400">autoHeal: <span className="text-rose-400">true</span>,</div>
                <div className="pl-6 text-zinc-400">telemetryUrl: <span className="text-orange-300">'wss://telemetry.internal'</span>,</div>
                <div className="pl-6 text-zinc-400">confidenceThreshold: <span className="text-purple-400">0.98</span></div>
                <div>{"});"}</div>
                <br />
                <div>agent.<span className="text-blue-300">on</span>(<span className="text-orange-300">'anomaly'</span>, <span className="text-blue-400">async</span> (incident) {"=> {"}</div>
                <div className="pl-6">console.<span className="text-blue-300">log</span>(<span className="text-orange-300">{"`Detected: ${incident.aiDiagnosis}`"}</span>);</div>
                <div className="pl-6"><span className="text-blue-400">await</span> agent.<span className="text-blue-300">dispatchFix</span>(incident.id);</div>
                <div>{"});"}</div>
              </div>

              {/* Bottom terminal pane */}
              <div className="h-32 border-t border-white/5 bg-[#050505] p-4 font-mono text-xs overflow-hidden relative">
                <div className="absolute top-0 left-4 px-2 py-0.5 bg-white/10 text-zinc-400 text-[9px] rounded-b border border-t-0 border-white/5">TERMINAL</div>
                <div className="mt-4 space-y-2 text-zinc-500">
                  <div className="flex space-x-2">
                    <span className="text-zinc-600">❯</span>
                    <span>Starting PulsePilot daemon...</span>
                  </div>
                  <div className="flex space-x-2">
                    <span className="text-emerald-500">✓</span>
                    <span className="text-zinc-300">Connected to DataDog stream</span>
                  </div>
                  <div className="flex space-x-2">
                    <span className="text-emerald-500">✓</span>
                    <span className="text-zinc-300">Ingesting logs at 24,050/sec</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Error Card - Minimalist */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -right-6 top-20 flex items-start space-x-3 rounded-lg border border-white/10 bg-[#111] p-4 shadow-2xl w-64 backdrop-blur-xl hidden lg:flex"
            >
              <div className="mt-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500/20 text-rose-500 shrink-0">
                <div className="h-1.5 w-1.5 rounded-full bg-rose-500" />
              </div>
              <div>
                <div className="text-xs font-medium text-white">DB Pool Exhausted</div>
                <div className="text-[11px] text-zinc-500 mt-1 leading-relaxed">Agent dispatched SQL connection limit increase script.</div>
                <div className="mt-2 text-[10px] text-emerald-500 font-medium">Resolved in 1.2s</div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
