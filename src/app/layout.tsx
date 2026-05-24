import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SimulationProvider } from "@/context/SimulationContext";
import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/context/ToastContext";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PulsePilot AI - Autonomous DevOps Failure Detection & Debugging Agent",
  description: "Detect outages, cluster anomalies, trace stack-logs, and trigger self-healing recommendations in real-time.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#030303]">
        {/* Mobile Blocker Overlay */}
        <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#030303] text-zinc-300 md:hidden p-6 text-center space-y-4">
          <svg className="w-12 h-12 text-violet-500 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
          <h2 className="text-xl font-bold font-mono text-zinc-100">Desktop Only</h2>
          <p className="text-sm font-sans leading-relaxed max-w-xs">
            PulsePilot&apos;s advanced developer console and telemetry dashboards are optimized for desktop screens. Please open this app on a wider screen for the full experience.
          </p>
        </div>

        <div className="hidden md:flex flex-col min-h-full w-full flex-1">
          <ToastProvider>
            <AuthProvider>
              <SimulationProvider>{children}</SimulationProvider>
            </AuthProvider>
          </ToastProvider>
        </div>
      </body>
    </html>
  );
}
