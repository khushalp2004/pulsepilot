"use client";

import React, { useState } from "react";
import { useSimulation } from "@/context/SimulationContext";
import { useToast } from "@/context/ToastContext";
import { 
  CreditCard, ShieldCheck, Check, Zap, Server, Activity, 
  HelpCircle, Loader2, DollarSign, Award, X 
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function BillingPortal() {
  const { billingPlan, setBillingPlan, logsIngestedCount } = useSimulation();
  const { toast } = useToast();

  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<"Free" | "Pro" | "Enterprise">("Free");
  const [loading, setLoading] = useState(false);
  const [successUpgrade, setSuccessUpgrade] = useState(false);

  // Stripe Checkout Form Mock Inputs
  const [cardHolder, setCardHolder] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");

  const planQuotaLimits = {
    Free: 150000,
    Pro: 5000000,
    Enterprise: 50000000
  };

  const currentLimit = planQuotaLimits[billingPlan];
  const quotaPercentage = Math.min(100, (logsIngestedCount / currentLimit) * 100);

  const openStripeCheckout = async (plan: "Free" | "Pro" | "Enterprise") => {
    if (plan === "Free") {
      setBillingPlan("Free");
      toast("Workspace downgraded to Free tier sandbox.", "info");
      return;
    }
    
    setLoading(true);
    setSelectedPlan(plan);
    
    try {
      const activeOrgId = localStorage.getItem("pp_active_org_id") || "global";
      
      const response = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan, organizationId: activeOrgId }),
      });
      
      const data = await response.json();
      
      if (data.success && data.url) {
        window.location.href = data.url;
      } else {
        toast("Failed to initialize Stripe checkout: " + data.error, "error");
        setLoading(false);
      }
    } catch (err: any) {
      console.error("Stripe error:", err);
      toast("Failed to reach Stripe checkout.", "error");
      setLoading(false);
    }
  };

  // Check for successful return from Stripe
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const searchParams = new URLSearchParams(window.location.search);
      const sessionId = searchParams.get("session_id");
      const returnPlan = searchParams.get("plan");
      
      if (sessionId && returnPlan) {
        setCheckoutModalOpen(true);
        setSuccessUpgrade(true);
        setBillingPlan(returnPlan as "Pro" | "Enterprise");
        
        // Clean up URL
        const newUrl = window.location.pathname;
        window.history.replaceState({}, document.title, newUrl);
        
        setTimeout(() => {
          setSuccessUpgrade(false);
          setCheckoutModalOpen(false);
        }, 5000);
      }
    }
  }, [setBillingPlan]);

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // This is no longer used since we redirect to Stripe Hosted Checkout
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      
      {/* Stripe Checkout Simulator Modal */}
      {checkoutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn">
          <div className="bg-[#0a0a0a] max-w-md w-full border border-white/10 rounded-2xl shadow-2xl relative overflow-hidden animate-scaleIn">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/5 px-6 py-4">
              <div className="flex items-center space-x-2">
                <CreditCard className="h-4.5 w-4.5 text-zinc-100" />
                <span className="text-xs font-bold text-white font-sans tracking-tight">Stripe Secured Checkout</span>
              </div>
              <button 
                onClick={() => setCheckoutModalOpen(false)}
                className="text-zinc-500 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {successUpgrade ? (
              /* Success Panel */
              <div className="p-8 text-center space-y-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 mx-auto animate-bounce">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-zinc-100 font-mono">Payment Successful!</h4>
                  <p className="text-[10px] text-zinc-400 font-sans leading-normal">
                    Workspace successfully upgraded to **{selectedPlan} Plan**. Ingestion limits updated.
                  </p>
                </div>
                <div className="text-[9px] font-mono text-zinc-600">
                  Stripe txn_id: ch_3M{Math.random().toString(36).substring(2, 10)}
                </div>
              </div>
            ) : (
              /* Stripe Credit Card Form */
              <form onSubmit={handleCheckoutSubmit} className="p-6 space-y-4 font-mono text-xs text-zinc-300">
                <div className="bg-violet-950/10 border border-violet-500/10 p-3 rounded-lg flex items-center justify-between">
                  <div>
                    <span className="text-[9px] text-violet-400 uppercase tracking-wider block">Upgrading Active Workspace</span>
                    <span className="text-xs font-bold text-zinc-200">{selectedPlan} Plan</span>
                  </div>
                  <span className="text-sm font-extrabold text-violet-400">
                    {selectedPlan === "Pro" ? "$49" : "$499"}<span className="text-[9px] font-normal text-zinc-500">/mo</span>
                  </span>
                </div>

                {/* Cardholder name */}
                <div className="space-y-1.5">
                  <label className="text-[9px] text-zinc-400 font-semibold uppercase block">Cardholder Name</label>
                  <input
                    type="text"
                    required
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value)}
                    placeholder="e.g. John Doe"
                    className="w-full bg-zinc-900/50 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-zinc-700"
                  />
                </div>

                {/* Card number */}
                <div className="space-y-1.5">
                  <label className="text-[9px] text-zinc-400 font-semibold uppercase block">Card Number</label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="4242 4242 4242 4242"
                      className="w-full bg-zinc-900/50 border border-zinc-800 rounded-lg pl-3 pr-8 py-2 text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-zinc-700"
                    />
                    <CreditCard className="absolute right-3 top-2.5 h-3.5 w-3.5 text-zinc-600" />
                  </div>
                </div>

                {/* Expiry and CVV inline */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] text-zinc-400 font-semibold uppercase block">Expiry Date</label>
                    <input
                      type="text"
                      required
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="MM/YY"
                      maxLength={5}
                      className="w-full bg-zinc-900/50 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-zinc-700 text-center"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] text-zinc-400 font-semibold uppercase block">CVC/CVV</label>
                    <input
                      type="password"
                      required
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      placeholder="***"
                      maxLength={3}
                      className="w-full bg-zinc-900/50 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-zinc-700 text-center"
                    />
                  </div>
                </div>

                <div className="text-[8px] text-zinc-500 leading-normal flex items-start space-x-1.5 pt-1">
                  <Check className="h-3 w-3 text-emerald-500 shrink-0 mt-0.5" />
                  <span>By confirming, you agree to enable usage-based telemetry log metering subscription. Powered securely by Stripe integrations.</span>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-violet-600 hover:bg-violet-700 px-4 py-2.5 rounded-lg font-bold text-white transition-all shadow-md shadow-violet-950/20 cursor-pointer flex items-center justify-center space-x-2 mt-4"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Processing Transaction...</span>
                    </>
                  ) : (
                    <span>Authorize & Upgrade</span>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Quota Progress Header Card */}
      <div className="bg-[#0a0a0a] rounded-xl border border-white/5 shadow-2xl p-5 space-y-4 relative overflow-hidden group">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white/[0.03] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400 border border-violet-500/20">
              <Server className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-sm font-bold text-zinc-200">Active Ingestion Meter</h3>
                <span className="px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-400 border border-violet-500/30 text-[9px] font-mono font-bold select-none">
                  {billingPlan} Plan
                </span>
              </div>
              <p className="text-[10px] text-zinc-500 mt-0.5">Logs processed in current billing cycle.</p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <span className="text-xl font-bold font-mono text-zinc-100">
              {logsIngestedCount.toLocaleString()}
            </span>
            <span className="text-zinc-500 text-xs font-mono"> / {currentLimit.toLocaleString()} logs</span>
          </div>
        </div>

        {/* Custom Progress Bar */}
        <div className="space-y-1.5 relative z-10">
          <div className="h-2 w-full bg-[#111] rounded-full overflow-hidden border border-white/5">
            <div 
              className={cn(
                "h-full rounded-full transition-all duration-1000",
                quotaPercentage > 85 ? "bg-rose-500" : quotaPercentage > 50 ? "bg-amber-500" : "bg-white"
              )} 
              style={{ width: `${quotaPercentage}%` }} 
            />
          </div>
          <div className="flex justify-between items-center text-[9px] font-mono text-zinc-500 select-none">
            <span>{quotaPercentage.toFixed(1)}% Quota Limit Consumed</span>
            {quotaPercentage > 80 && <span className="text-rose-400">Warning: Quota limits approaching</span>}
          </div>
        </div>
      </div>

      {/* Plan Card Pricing Deck */}
      <div className="space-y-4">
        <div>
          <h3 className="text-sm font-bold text-white font-sans tracking-tight">Workspace Plans</h3>
          <p className="text-[10px] text-zinc-500 mt-0.5">Select a telemetry scale tier tailored for your services.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Free sandbox card */}
          <div className={cn(
            "bg-[#0a0a0a] rounded-2xl border p-5 space-y-6 relative overflow-hidden transition-all flex flex-col justify-between group/card shadow-2xl",
            billingPlan === "Free" 
              ? "border-white/20" 
              : "border-white/5"
          )}>
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-white/[0.02] via-transparent to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity pointer-events-none" />
            <div className="space-y-4 relative z-10">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest font-mono">Free Plan</span>
                {billingPlan === "Free" && <span className="px-2 py-0.5 rounded bg-white/10 text-white border border-white/20 text-[8px] font-bold tracking-wider">CURRENT</span>}
              </div>
              <div className="flex items-baseline">
                <span className="text-3xl font-extrabold text-white">$0</span>
                <span className="text-zinc-500 text-[10px] font-mono ml-1">/mo</span>
              </div>
              <p className="text-[10px] text-zinc-400 leading-normal">
                Perfect for hobby projects and testing telemetry configurations.
              </p>
              
              <ul className="space-y-2 text-[9px] font-mono text-zinc-400 pt-2 border-t border-zinc-900/60">
                <li className="flex items-center space-x-2">
                  <Check className="h-3.5 w-3.5 text-violet-400" />
                  <span>150,000 logs/mo quota</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Check className="h-3.5 w-3.5 text-violet-400" />
                  <span>Heuristics AI Diagnostics</span>
                </li>
                <li className="flex items-center space-x-2 text-zinc-600">
                  <X className="h-3.5 w-3.5" />
                  <span>No Slack Alerts integration</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => openStripeCheckout("Free")}
              disabled={billingPlan === "Free"}
              className={cn(
                "w-full px-3 py-2 rounded-lg font-bold text-xs transition-all text-center cursor-pointer block mt-4 font-sans relative z-10",
                billingPlan === "Free" 
                  ? "bg-[#111] text-zinc-600 border border-white/5 cursor-not-allowed" 
                  : "bg-white hover:bg-zinc-200 text-[#050505]"
              )}
            >
              Downgrade Plan
            </button>
          </div>

          {/* Professional card */}
          <div className={cn(
            "bg-[#0a0a0a] rounded-2xl border p-5 space-y-6 relative overflow-hidden transition-all flex flex-col justify-between group/card shadow-2xl",
            billingPlan === "Pro" 
              ? "border-white/20" 
              : "border-white/5"
          )}>
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-white/[0.02] via-transparent to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity pointer-events-none" />
            <div className="space-y-4 relative z-10">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest font-mono">Pro Plan</span>
                {billingPlan === "Pro" && <span className="px-2 py-0.5 rounded bg-white/10 text-white border border-white/20 text-[8px] font-bold tracking-wider">CURRENT</span>}
              </div>
              <div className="flex items-baseline">
                <span className="text-3xl font-extrabold text-white">$49</span>
                <span className="text-zinc-500 text-[10px] font-mono ml-1">/mo</span>
              </div>
              <p className="text-[10px] text-zinc-400 leading-normal">
                Advanced AI insights and Slack notifications for core production services.
              </p>
              
              <ul className="space-y-2 text-[9px] font-mono text-zinc-400 pt-2 border-t border-zinc-900/60">
                <li className="flex items-center space-x-2">
                  <Check className="h-3.5 w-3.5 text-violet-400" />
                  <span>5,000,000 logs/mo quota</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Check className="h-3.5 w-3.5 text-violet-400" />
                  <span>Premium Groq AI Diagnostics</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Check className="h-3.5 w-3.5 text-violet-400" />
                  <span>Slack Integration Enabled</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => openStripeCheckout("Pro")}
              className={cn(
                "w-full px-3 py-2 rounded-lg font-bold text-xs transition-all text-center cursor-pointer block mt-4 font-sans relative z-10",
                billingPlan === "Pro" 
                  ? "bg-[#111] text-zinc-600 border border-white/5 cursor-not-allowed" 
                  : "bg-white hover:bg-zinc-200 text-[#050505]"
              )}
            >
              {billingPlan === "Pro" ? "Active Plan" : "Upgrade with Stripe"}
            </button>
          </div>

          {/* Enterprise card */}
          <div className={cn(
            "bg-[#0a0a0a] rounded-2xl border p-5 space-y-6 relative overflow-hidden transition-all flex flex-col justify-between group/card shadow-2xl",
            billingPlan === "Enterprise" 
              ? "border-white/20" 
              : "border-white/5"
          )}>
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-white/[0.02] via-transparent to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity pointer-events-none" />
            <div className="space-y-4 relative z-10">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest font-mono">Enterprise Plan</span>
                {billingPlan === "Enterprise" && <span className="px-2 py-0.5 rounded bg-white/10 text-white border border-white/20 text-[8px] font-bold tracking-wider">CURRENT</span>}
              </div>
              <div className="flex items-baseline">
                <span className="text-3xl font-extrabold text-white">$499</span>
                <span className="text-zinc-500 text-[10px] font-mono ml-1">/mo</span>
              </div>
              <p className="text-[10px] text-zinc-400 leading-normal">
                Maximum scale observability clusters with custom webhook escalation integrations.
              </p>
              
              <ul className="space-y-2 text-[9px] font-mono text-zinc-400 pt-2 border-t border-zinc-900/60">
                <li className="flex items-center space-x-2">
                  <Check className="h-3.5 w-3.5 text-violet-400" />
                  <span>50,000,000 logs/mo quota</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Check className="h-3.5 w-3.5 text-violet-400" />
                  <span>Unlimited LLM diagnostics</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Check className="h-3.5 w-3.5 text-violet-400" />
                  <span>Jira, Slack & custom webhooks</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => openStripeCheckout("Enterprise")}
              className={cn(
                "w-full px-3 py-2 rounded-lg font-bold text-xs transition-all text-center cursor-pointer block mt-4 font-sans relative z-10",
                billingPlan === "Enterprise" 
                  ? "bg-[#111] text-zinc-600 border border-white/5 cursor-not-allowed" 
                  : "bg-white hover:bg-zinc-200 text-[#050505]"
              )}
            >
              {billingPlan === "Enterprise" ? "Active Plan" : "Upgrade with Stripe"}
            </button>
          </div>

        </div>
      </div>

    </div>
  );
}
