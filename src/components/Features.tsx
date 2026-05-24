"use client";

import React from "react";
import { motion } from "framer-motion";
import { 
  Brain, Activity, Layers, Sparkles, History, BellRing, ChevronRight 
} from "lucide-react";

import { cn } from "@/lib/utils";

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  delay: number;
  className?: string;
}

const FeatureCard: React.FC<FeatureCardProps> = ({ icon, title, description, delay, className }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay }}
      className={cn("glass-panel glow-border-hover rounded-2xl p-8 relative overflow-hidden transition-all hover:bg-zinc-900/40 group cursor-pointer border border-zinc-800/80 shadow-[0_4px_20px_rgba(0,0,0,0.5)] flex flex-col justify-between", className)}
    >
      <div className="absolute top-0 right-0 h-32 w-32 rounded-full bg-violet-600/5 blur-[40px] group-hover:bg-violet-600/20 transition-all duration-500" />
      
      <div>
        {/* Icon frame */}
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-900/80 border border-zinc-800 text-violet-400 group-hover:text-cyan-400 group-hover:border-violet-500/30 transition-all duration-500 shadow-inner">
          {icon}
        </div>

        <h3 className="text-zinc-100 font-extrabold text-lg mt-6 group-hover:text-white transition-colors tracking-tight font-sans">
          {title}
        </h3>
        
        <p className="text-zinc-400 text-sm mt-3 leading-relaxed">
          {description}
        </p>
      </div>

      <div className="mt-8 flex items-center space-x-1.5 text-[11px] text-zinc-500 font-bold uppercase tracking-wider group-hover:text-violet-400 transition-colors select-none font-mono">
        <span>Explore telemetry</span>
        <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </div>
    </motion.div>
  );
};

export default function Features() {
  const items = [
    {
      icon: <Brain className="h-5 w-5" />,
      title: "AI Root Cause Isolation",
      description: "Autonomous models trace telemetry dependency graphs to pinpoint code-level bugs and config failures.",
      className: "md:col-span-2 md:row-span-2 bg-gradient-to-br from-zinc-950 to-violet-950/20"
    },
    {
      icon: <Activity className="h-5 w-5" />,
      title: "Real-Time Stream",
      description: "Sub-second logs ingestion and stats streaming.",
      className: "md:col-span-1 md:row-span-1"
    },
    {
      icon: <Layers className="h-5 w-5" />,
      title: "Log Clustering",
      description: "Consolidate duplicate lines into groupings.",
      className: "md:col-span-1 md:row-span-1"
    },
    {
      icon: <Sparkles className="h-5 w-5" />,
      title: "Heuristics & Recommendations",
      description: "Get instant suggested patches, shell commands, and deployment scripts to mitigate outages.",
      className: "md:col-span-1 md:row-span-1"
    },
    {
      icon: <History className="h-5 w-5" />,
      title: "Timeline Replay Logs",
      description: "Rewind and replay state metrics before an incident to analyze propagation paths visually.",
      className: "md:col-span-2 md:row-span-1 bg-gradient-to-tr from-zinc-950 to-cyan-950/10"
    },
    {
      icon: <BellRing className="h-5 w-5" />,
      title: "Prioritized Smart Alerts",
      description: "Filter noise and alert developers only to business-critical failures and SLA violations.",
      className: "md:col-span-1 md:row-span-1"
    },
  ];

  return (
    <section id="features" className="py-24 bg-zinc-950/40 border-b border-zinc-900">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Heading */}
        <div className="text-center space-y-4">
          <span className="text-[10px] font-bold text-violet-400 uppercase tracking-[0.2em] bg-violet-500/10 border border-violet-500/20 px-4 py-1.5 rounded-full inline-block">
            Core Capabilities
          </span>
          <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-zinc-50">
            Engineered for high-throughput DevOps
          </h2>
          <p className="text-zinc-400 text-sm md:text-base max-w-xl mx-auto leading-relaxed">
            Everything your platform team needs to resolve issues before users complain.
          </p>
        </div>

        {/* Feature Cards Grid (Bento) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:auto-rows-[250px]">
          {items.map((feat, idx) => (
            <FeatureCard 
              key={idx}
              icon={feat.icon}
              title={feat.title}
              description={feat.description}
              delay={idx * 0.1}
              className={feat.className}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
