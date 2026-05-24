"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Activity, ShieldCheck, ArrowRight, Zap, CheckCircle2 } from "lucide-react";
import Hero from "@/components/Hero";
import Features from "@/components/Features";
import Footer from "@/components/Footer";
import { cn } from "@/lib/utils";

export default function LandingPage() {
  const router = useRouter();

  const pricingPlans = [
    {
      name: "Free",
      price: "$0",
      description: "Perfect for hobby projects and testing telemetry configurations.",
      features: [
        "150,000 logs/month quota",
        "Heuristic AI Diagnostics",
        "1 active microservice project",
        "Local driver cache database"
      ],
      popular: false,
      cta: "Launch Sandbox"
    },
    {
      name: "Pro",
      price: "$49",
      description: "Advanced AI insights and Slack notifications for core production services.",
      features: [
        "5,000,000 logs/month quota",
        "Premium Groq AI Diagnostics",
        "Slack Integration Enabled",
        "Unlimited active microservices",
        "Supabase realtime WebSocket sync"
      ],
      popular: true,
      cta: "Launch Pro Workspace"
    },
    {
      name: "Enterprise",
      price: "$499",
      description: "Maximum scale observability clusters with custom webhook escalation integrations.",
      features: [
        "50,000,000 logs/month quota",
        "Unlimited LLM diagnostics",
        "Jira, Slack & custom webhooks",
        "99.99% uptime SLA agreements",
        "Custom SSO & RLS setups"
      ],
      popular: false,
      cta: "Contact Platform Team"
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#030303] text-zinc-100 selection:bg-violet-500/30 selection:text-violet-100 overflow-x-hidden">
      
      {/* Landing Navbar */}
      <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-[#000000]/60 backdrop-blur-2xl">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-3">
            <Image src="/pulsepilot-svg.svg" alt="PulsePilot Logo" width={28} height={28} className="rounded" />
            <span className="font-bold text-sm tracking-tight text-white font-sans">
              PulsePilot
            </span>
          </div>

          <nav className="hidden sm:flex items-center space-x-8 text-[13px] font-medium text-zinc-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Documentation</a>
          </nav>

          <Link
            href="/dashboard"
            className="flex items-center space-x-1.5 rounded-md bg-white px-4 py-1.5 text-[13px] font-medium text-black transition-all hover:bg-zinc-200 active:scale-[0.98] cursor-pointer"
          >
            <span>Launch Workspace</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      {/* Hero Showcase Section */}
      <Hero />

      {/* Trusted By Banner */}
      <section className="border-b border-zinc-900 bg-zinc-950/40 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest font-semibold">
            Trusted by Engineering Teams at Forward-Thinking Companies
          </p>
          <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16 opacity-50 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-500">
            {/* Mock Company Logos */}
            <div className="flex items-center space-x-2 font-bold text-lg text-zinc-300 font-sans tracking-tight">
              <Zap className="h-5 w-5 text-zinc-400" />
              <span>AcmeCorp</span>
            </div>
            <div className="flex items-center space-x-2 font-bold text-lg text-zinc-300 font-sans tracking-tight">
              <Activity className="h-5 w-5 text-zinc-400" />
              <span>NovaTech</span>
            </div>
            <div className="flex items-center space-x-2 font-bold text-lg text-zinc-300 font-sans tracking-tight">
              <ShieldCheck className="h-5 w-5 text-zinc-400" />
              <span>FortressSecurity</span>
            </div>
            <div className="flex items-center space-x-2 font-bold text-lg text-zinc-300 font-sans tracking-tight">
              <svg className="h-5 w-5 text-zinc-400" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 22h20L12 2zm0 3.8l7.2 14.4H4.8L12 5.8z"/></svg>
              <span>Vanguard API</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Showcase Grid */}
      <Features />

      {/* Pricing Showcase Grid */}
      <section id="pricing" className="py-24 bg-zinc-950 border-t border-b border-zinc-900 relative overflow-hidden">
        {/* Glows */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-cyan-600/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16 relative z-10">
          
          {/* Header */}
          <div className="text-center space-y-4">
            <span className="text-[10px] font-bold text-violet-400 uppercase tracking-[0.2em] bg-violet-500/10 border border-violet-500/20 px-4 py-1.5 rounded-full inline-block">
              Transparent Pricing
            </span>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-zinc-50">
              Predictable scaling for every team
            </h2>
            <p className="text-zinc-400 text-sm md:text-base max-w-xl mx-auto leading-relaxed">
              No hidden compute fees. No unpredictable overages. Deploy on your terms and scale infinitely with transparent, tier-based limits.
            </p>
          </div>

          {/* Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {pricingPlans.map((plan, idx) => (
              <div
                key={idx}
                className={cn(
                  "glass-panel rounded-2xl p-8 relative flex flex-col justify-between border transition-all duration-300",
                  plan.popular
                    ? "border-violet-500/40 bg-zinc-900/40 shadow-[0_0_40px_rgba(139,92,246,0.15)] scale-[1.02] md:-translate-y-2"
                    : "border-zinc-800/80 bg-zinc-950/40 hover:border-zinc-700 hover:bg-zinc-900/50"
                )}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-0 right-0 flex justify-center">
                    <span className="rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 p-[1px] shadow-[0_0_15px_rgba(139,92,246,0.5)]">
                      <div className="flex items-center space-x-1.5 rounded-full bg-zinc-950 px-4 py-1">
                        <Zap className="h-3 w-3 text-cyan-400 fill-cyan-400" />
                        <span className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-100">Most Popular</span>
                      </div>
                    </span>
                  </div>
                )}

                <div>
                  <div className="text-[11px] font-mono font-bold uppercase tracking-widest text-zinc-500 mb-4">
                    {plan.name}
                  </div>
                  <div className="flex items-baseline space-x-1 mb-4 select-none">
                    <span className="text-5xl font-extrabold text-zinc-50 tracking-tight">{plan.price}</span>
                    {plan.price !== "Custom" && <span className="text-zinc-500 text-sm font-mono">/mo</span>}
                  </div>
                  <p className="text-sm text-zinc-400 leading-relaxed mb-8 h-12">
                    {plan.description}
                  </p>

                  <div className="border-t border-zinc-900 pt-8 mb-8 space-y-4">
                    {plan.features.map((feat, fIdx) => (
                      <div key={fIdx} className="flex items-start space-x-3 text-sm text-zinc-300">
                        <CheckCircle2 className="h-5 w-5 text-violet-400 shrink-0" />
                        <span className="leading-relaxed">{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Link
                  href="/dashboard"
                  className={cn(
                    "w-full h-12 flex items-center justify-center space-x-2 rounded-xl text-xs font-bold font-mono uppercase tracking-wider transition-all cursor-pointer active:scale-[0.98]",
                    plan.popular
                      ? "bg-violet-600 hover:bg-violet-500 text-zinc-50 shadow-[0_0_20px_rgba(139,92,246,0.3)]"
                      : "bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800"
                  )}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
}
