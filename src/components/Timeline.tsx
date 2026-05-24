"use client";

import React from "react";
import { motion } from "framer-motion";
import { useSimulation } from "@/context/SimulationContext";
import { 
  AlertTriangle, AlertCircle, CheckCircle2, Info, ArrowDown, Activity 
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function Timeline() {
  const { timeline, scenario } = useSimulation();

  // Helper mapping for status colors
  const getStatusIcon = (status: "critical" | "warning" | "info" | "success") => {
    switch (status) {
      case "critical":
        return <AlertCircle className="h-4.5 w-4.5 text-rose-400" />;
      case "warning":
        return <AlertTriangle className="h-4.5 w-4.5 text-amber-400" />;
      case "success":
        return <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400" />;
      default:
        return <Info className="h-4.5 w-4.5 text-cyan-400" />;
    }
  };

  const getNodeColor = (status: "critical" | "warning" | "info" | "success") => {
    switch (status) {
      case "critical":
        return "border-rose-500 bg-zinc-950 shadow-[0_0_12px_#f43f5e]";
      case "warning":
        return "border-amber-500 bg-zinc-950 shadow-[0_0_12px_#f59e0b]";
      case "success":
        return "border-emerald-500 bg-zinc-950 shadow-[0_0_12px_#10b981]";
      default:
        return "border-cyan-500 bg-zinc-950 shadow-[0_0_12px_#06b6d4]";
    }
  };

  return (
    <div className="relative w-full">

        {/* Timeline body */}
        <div className="relative mt-2">
          
          {/* Vertical line connector */}
          <div className="absolute left-[13px] top-4 bottom-4 w-[2px] bg-white/5" />
          
          {/* Animated path overlays */}
          <motion.div 
            initial={{ height: 0 }}
            animate={{ height: "100%" }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            key={scenario} // Refires animation when scenario switches
            className="absolute left-[13px] top-4 bottom-4 w-[2px] bg-gradient-to-b from-cyan-500/50 via-white/10 to-transparent origin-top"
          />

          {/* List of timeline nodes */}
          <div className="space-y-6">
            {timeline.map((event, idx) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: idx * 0.2 }}
                className="relative flex items-start space-x-6"
              >
                
                {/* Timeline node */}
                <div className={cn(
                  "relative z-10 flex h-7 w-7 items-center justify-center rounded-full border-2 transition-all duration-500 shrink-0 bg-[#0a0a0a]",
                  event.status === "critical" ? "border-rose-500 shadow-[0_0_12px_#f43f5e]" :
                  event.status === "warning" ? "border-amber-500 shadow-[0_0_12px_#f59e0b]" :
                  event.status === "success" ? "border-emerald-500 shadow-[0_0_12px_#10b981]" :
                  "border-white/20 shadow-[0_0_12px_rgba(255,255,255,0.1)]"
                )}>
                  {getStatusIcon(event.status)}
                </div>

                {/* Event Card content */}
                <div className="flex-1 bg-black/40 rounded-xl border border-white/5 p-3 relative top-[-4px] hover:border-white/20 transition-colors shadow-inner group">
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white/[0.03] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none rounded-xl" />
                  
                  <div className="flex flex-col gap-2 mb-2 relative z-10">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-mono text-zinc-500 flex items-center gap-1.5 bg-[#111] px-1.5 py-0.5 rounded border border-white/5 w-fit select-none">
                        <span className="h-1 w-1 rounded-full bg-white/30" />
                        <span>{event.time}</span>
                      </span>
                      <span className={cn(
                        "text-[8px] font-bold uppercase tracking-widest",
                        event.status === "critical" ? "text-rose-400" :
                        event.status === "warning" ? "text-amber-400" :
                        event.status === "success" ? "text-emerald-400" : "text-cyan-400"
                      )}>
                        {event.status}
                      </span>
                    </div>
                    <p className="text-zinc-300 text-[11px] font-sans tracking-tight leading-relaxed">
                      {event.event}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Down arrow marker at bottom */}
          <div className="absolute left-[3px] bottom-[-16px] flex items-center justify-center h-5 w-5 rounded-full border border-white/10 bg-[#0a0a0a]">
            <ArrowDown className="h-3 w-3 text-zinc-600 animate-bounce" />
          </div>
        </div>
    </div>
  );
}
