import React from "react";
import { cn } from "@/lib/utils";

interface DashboardSectionProps {
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export function DashboardSection({ title, description, children, className }: DashboardSectionProps) {
  return (
    <section className={cn("space-y-6", className)}>
      {(title || description) && (
        <div className="space-y-1 border-b border-white/[0.02] pb-3 mb-6">
          {title && (
            <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-400 font-mono">
              {title}
            </h3>
          )}
          {description && (
            <p className="text-[11px] text-zinc-500 max-w-2xl leading-relaxed">
              {description}
            </p>
          )}
        </div>
      )}
      <div className="w-full">
        {children}
      </div>
    </section>
  );
}
