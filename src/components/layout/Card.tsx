import React from "react";
import { cn } from "@/lib/utils";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  noPadding?: boolean;
}

export function Card({ children, className, noPadding = false }: CardProps) {
  return (
    <div className={cn(
      "bg-[#050505] rounded-2xl border border-white/[0.04] shadow-2xl relative overflow-hidden group hover:border-white/10 transition-all",
      !noPadding && "p-6",
      className
    )}>
      {/* Universal premium highlight inset */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white/[0.03] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-0" />
      {children}
    </div>
  );
}
