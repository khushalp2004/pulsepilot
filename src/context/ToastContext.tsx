"use client";

import React, { createContext, useContext, useState, useCallback, ReactNode } from "react";
import { X, CheckCircle, AlertCircle, Info, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

export type ToastType = "success" | "error" | "info" | "warning";

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextProps {
  toast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextProps | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((message: string, type: ToastType = "info") => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      {/* Toast Container */}
      <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 max-w-sm w-full pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={cn(
              "pointer-events-auto flex items-start p-4 rounded-xl border shadow-2xl transition-all duration-300 animate-slideIn backdrop-blur-md font-mono",
              t.type === "success" && "bg-emerald-950/40 border-emerald-500/30 text-emerald-300",
              t.type === "error" && "bg-rose-950/40 border-rose-500/30 text-rose-300",
              t.type === "warning" && "bg-amber-950/40 border-amber-500/30 text-amber-300",
              t.type === "info" && "bg-violet-950/40 border-violet-500/30 text-violet-300"
            )}
          >
            <div className="flex-shrink-0 mr-3 mt-0.5">
              {t.type === "success" && <CheckCircle className="h-4.5 w-4.5" />}
              {t.type === "error" && <AlertCircle className="h-4.5 w-4.5" />}
              {t.type === "warning" && <ShieldAlert className="h-4.5 w-4.5" />}
              {t.type === "info" && <Info className="h-4.5 w-4.5" />}
            </div>
            <div className="flex-1 text-xs leading-relaxed font-sans font-medium pr-2">
              {t.message}
            </div>
            <button
              onClick={() => removeToast(t.id)}
              className="flex-shrink-0 text-zinc-500 hover:text-zinc-300 transition-colors focus:outline-none"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}
