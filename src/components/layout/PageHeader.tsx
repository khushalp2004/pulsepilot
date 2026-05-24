import React from "react";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  children?: React.ReactNode;
  className?: string;
}

export function PageHeader({ icon: Icon, title, description, children, className }: PageHeaderProps) {
  return (
    <div className={cn("flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-white/5", className)}>
      <div className="space-y-1">
        <div className="flex items-center space-x-2">
          {Icon && <Icon className="h-5 w-5 text-zinc-100 opacity-90" />}
          <h1 className="text-2xl font-bold tracking-tight text-white font-sans">{title}</h1>
        </div>
        {description && (
          <p className="text-sm tracking-wide text-zinc-500">
            {description}
          </p>
        )}
      </div>
      {children && (
        <div className="flex items-center gap-3 shrink-0">
          {children}
        </div>
      )}
    </div>
  );
}
