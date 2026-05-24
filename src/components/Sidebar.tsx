"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSimulation } from "@/context/SimulationContext";
import { useAuth } from "@/context/AuthContext";
import { 
  Activity, Brain, LogOut,
  ShieldCheck, Building2, Plus, ChevronsUpDown, FolderOpen, Bell,
  CreditCard, Server, Zap, HeartPulse, Search, Link2, GitBranch, Key, Globe, Users
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function Sidebar() {
  const pathname = usePathname();
  const { 
    dbStatus, 
    organizations, 
    projects, 
    activeOrg, 
    setActiveOrg, 
    activeProject, 
    setActiveProject,
    createOrganization,
    createProject,
    pendingInvites,
    acceptInvite,
    declineInvite,
    logsIngestedCount,
    billingPlan,
    scenario
  } = useSimulation();
  const { user, signOut } = useAuth();

  // Dropdown UI states
  const [orgOpen, setOrgOpen] = useState(false);
  const [projOpen, setProjOpen] = useState(false);
  const [newOrgName, setNewOrgName] = useState("");
  const [newProjName, setNewProjName] = useState("");
  const [showNewOrgInput, setShowNewOrgInput] = useState(false);
  const [showNewProjInput, setShowNewProjInput] = useState(false);
  const [showInvites, setShowInvites] = useState(false);

  const orgRef = useRef<HTMLDivElement>(null);
  const projRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside clicks using a standard React ref containment check
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (orgRef.current && !orgRef.current.contains(e.target as Node)) {
        setOrgOpen(false);
      }
      if (projRef.current && !projRef.current.contains(e.target as Node)) {
        setProjOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const filteredProjects = projects.filter(p => p.org_id === activeOrg?.id);

  const navGroups = [
    {
      title: "OBSERVABILITY",
      items: [
        { name: "Live Telemetry", href: "/dashboard", icon: Activity },
        { name: "AI Diagnostics", href: "/incidents", icon: Brain },
      ]
    },
    {
      title: "DEVELOPER PLATFORM",
      items: [
        { name: "Diagnostic Rules", href: "/settings/diagnostics", icon: ShieldCheck },
        { name: "Integrations & Webhooks", href: "/settings/integrations", icon: Link2 },
        { name: "API Keys", href: "/settings/keys", icon: Key },
      ]
    },
    {
      title: "WORKSPACE SETTINGS",
      items: [
        { name: "Workspace & Team", href: "/settings/workspace", icon: Building2 },
        { name: "Usage & Billing", href: "/settings/billing", icon: CreditCard },
      ]
    }
  ];

  const getStatusDotColor = () => {
    if (dbStatus === "connected") return "bg-emerald-500 shadow-[0_0_8px_#10b981]";
    if (dbStatus === "missing-tables") return "bg-amber-500 shadow-[0_0_8px_#f59e0b]";
    return "bg-zinc-600";
  };

  const getStatusText = () => {
    if (dbStatus === "connected") return "Supabase Active";
    if (dbStatus === "missing-tables") return "Setup Required";
    return "Local Driver Mode";
  };

  return (
    <aside className="w-64 border-r border-white/5 bg-[#050505] flex flex-col shrink-0 relative z-20">
      {/* Sidebar Header Brand */}
      <div className="h-14 px-6 border-b border-white/5 flex items-center justify-between">
        <Link href="/" className="flex items-center space-x-2.5">
          <Image src="/pulsepilot-svg.svg" alt="PulsePilot Logo" width={28} height={28} className="rounded" />
          <span className="font-bold text-sm tracking-tight text-white font-sans">
            PulsePilot
          </span>
        </Link>
        <div className="relative">
          <button 
            onClick={() => setShowInvites(!showInvites)}
            className="relative p-1.5 rounded-md hover:bg-zinc-900 text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            <Bell className="h-4 w-4" />
            {pendingInvites.length > 0 && (
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-zinc-950 animate-pulse" />
            )}
          </button>
          
          {showInvites && (
            <div className="absolute left-0 mt-2 w-72 bg-zinc-950 border border-zinc-800 rounded-lg shadow-[0_20px_60px_rgba(0,0,0,0.6)] z-50 p-3 space-y-3 font-mono">
              <div className="text-[10px] font-semibold text-zinc-400 uppercase px-1 border-b border-zinc-900 pb-1.5 flex items-center justify-between">
                <span>Notifications Center</span>
                <span className="bg-violet-500/10 text-violet-400 px-1.5 py-0.5 rounded text-[8px]">{pendingInvites.length + (scenario !== "HEALTHY" ? 1 : 0)} New</span>
              </div>
              
              {/* System Alerts */}
              <div className="space-y-2">
                {scenario !== "HEALTHY" ? (
                  <div className="bg-rose-500/10 border border-rose-500/20 rounded p-2.5 flex items-start space-x-2">
                    <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse mt-1 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-rose-400">{scenario} Detected</div>
                      <div className="text-[9px] text-zinc-400 mt-0.5 font-sans leading-relaxed">PulsePilot agent detected elevated error rates and anomalies. Please review diagnostics.</div>
                    </div>
                  </div>
                ) : (
                  <div className="text-[10px] text-zinc-500 px-1 py-0.5 italic flex items-center space-x-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    <span>System Nominal</span>
                  </div>
                )}
              </div>

              {/* Pending Invites */}
              {pendingInvites.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-zinc-900">
                  <div className="text-[9px] text-zinc-500 uppercase px-1">Workspace Invites</div>
                  {pendingInvites.map(inv => (
                    <div key={inv.id} className="bg-zinc-900/50 rounded p-2 border border-zinc-800">
                      <div className="text-[10px] text-zinc-300 truncate mb-2">
                        Org ID: {inv.org_id.substring(0,8)}...
                      </div>
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => acceptInvite(inv.id)}
                          className="flex-1 bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30 text-[10px] py-1 rounded transition-colors"
                        >
                          Accept
                        </button>
                        <button 
                          onClick={() => declineInvite(inv.id)}
                          className="flex-1 bg-rose-600/20 text-rose-400 hover:bg-rose-600/30 text-[10px] py-1 rounded transition-colors"
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Switchers Section */}
      <div className="px-4 py-4 border-b border-zinc-900/60 space-y-3">
        
        {/* Organization Switcher */}
        <div className="relative" ref={orgRef}>
          <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest font-semibold block mb-2 px-1">
            Organization
          </label>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setOrgOpen(!orgOpen);
              setProjOpen(false);
            }}
            className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-zinc-900 border border-transparent hover:border-zinc-800 text-xs text-zinc-300 transition-all font-mono"
          >
            <div className="flex items-center space-x-2 truncate">
              <Building2 className="h-3.5 w-3.5 text-zinc-500 shrink-0" />
              <span className="truncate">{activeOrg ? activeOrg.name : "Select Org"}</span>
            </div>
            <ChevronsUpDown className="h-3 w-3 text-zinc-600 shrink-0 ml-1" />
          </button>

          {orgOpen && (
            <div 
              onClick={(e) => e.stopPropagation()}
              className="absolute left-0 right-0 mt-1.5 z-50 rounded-lg border border-zinc-800 bg-zinc-950 p-1.5 shadow-xl space-y-1"
            >
              <div className="max-h-36 overflow-y-auto space-y-0.5">
                {organizations.map((org) => (
                  <button
                    key={org.id}
                    onClick={() => {
                      setActiveOrg(org);
                      setOrgOpen(false);
                      const orgProjs = projects.filter(p => p.org_id === org.id);
                      setActiveProject(orgProjs.length > 0 ? orgProjs[0] : null);
                    }}
                    className={cn(
                      "w-full text-left px-2 py-1.5 rounded text-xs transition-colors font-mono flex items-center space-x-2",
                      activeOrg?.id === org.id 
                        ? "bg-violet-600/10 text-violet-300 font-semibold" 
                        : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
                    )}
                  >
                    <Building2 className="h-3 w-3 shrink-0" />
                    <span className="truncate">{org.name}</span>
                  </button>
                ))}
              </div>

              <div className="border-t border-zinc-900 pt-1.5 mt-1">
                {showNewOrgInput ? (
                  <div className="flex items-center space-x-1 px-1">
                    <input
                      type="text"
                      placeholder="Org name..."
                      value={newOrgName}
                      onChange={(e) => setNewOrgName(e.target.value)}
                      className="flex-1 bg-zinc-900 border border-zinc-850 rounded px-1.5 py-1 text-[10px] text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-violet-500 font-mono"
                      onKeyDown={async (e) => {
                        if (e.key === "Enter" && newOrgName.trim()) {
                          await createOrganization(newOrgName.trim());
                          setNewOrgName("");
                          setShowNewOrgInput(false);
                        }
                      }}
                    />
                    <button
                      onClick={async () => {
                        if (newOrgName.trim()) {
                          await createOrganization(newOrgName.trim());
                          setNewOrgName("");
                          setShowNewOrgInput(false);
                        }
                      }}
                      className="p-1 rounded bg-violet-600 hover:bg-violet-500 text-zinc-100"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowNewOrgInput(true)}
                    className="w-full flex items-center space-x-1.5 px-2 py-1 text-[10px] text-zinc-500 hover:text-zinc-300 font-mono font-bold"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Create Org</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Project Switcher */}
        <div className="relative" ref={projRef}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setProjOpen(!projOpen);
              setOrgOpen(false);
            }}
            className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-zinc-900 border border-transparent hover:border-zinc-800 text-xs text-zinc-300 transition-all font-mono"
          >
            <div className="flex items-center space-x-2 truncate">
              <FolderOpen className="h-3.5 w-3.5 text-zinc-500 shrink-0" />
              <span className="truncate">{activeProject ? activeProject.name : "Select Project"}</span>
            </div>
            <ChevronsUpDown className="h-3 w-3 text-zinc-600 shrink-0 ml-1" />
          </button>

          {projOpen && (
            <div 
              onClick={(e) => e.stopPropagation()}
              className="absolute left-0 right-0 mt-1.5 z-50 rounded-lg border border-zinc-800 bg-zinc-950 p-1.5 shadow-xl space-y-1"
            >
              <div className="max-h-36 overflow-y-auto space-y-0.5">
                {filteredProjects.map((proj) => (
                  <button
                    key={proj.id}
                    onClick={() => {
                      setActiveProject(proj);
                      setProjOpen(false);
                    }}
                    className={cn(
                      "w-full text-left px-2 py-1.5 rounded text-xs transition-colors font-mono flex items-center space-x-2",
                      activeProject?.id === proj.id 
                        ? "bg-violet-600/10 text-violet-300 font-semibold" 
                        : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
                    )}
                  >
                    <FolderOpen className="h-3 w-3 shrink-0" />
                    <span className="truncate">{proj.name}</span>
                  </button>
                ))}
                {filteredProjects.length === 0 && (
                  <div className="text-[10px] text-zinc-600 p-2 text-center font-mono">
                    No projects found
                  </div>
                )}
              </div>

              <div className="border-t border-zinc-900 pt-1.5 mt-1">
                {showNewProjInput ? (
                  <div className="flex items-center space-x-1 px-1">
                    <input
                      type="text"
                      placeholder="Project name..."
                      value={newProjName}
                      onChange={(e) => setNewProjName(e.target.value)}
                      className="flex-1 bg-zinc-900 border border-zinc-850 rounded px-1.5 py-1 text-[10px] text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-violet-500 font-mono"
                      onKeyDown={async (e) => {
                        if (e.key === "Enter" && newProjName.trim()) {
                          await createProject(newProjName.trim());
                          setNewProjName("");
                          setShowNewProjInput(false);
                        }
                      }}
                    />
                    <button
                      onClick={async () => {
                        if (newProjName.trim()) {
                          await createProject(newProjName.trim());
                          setNewProjName("");
                          setShowNewProjInput(false);
                        }
                      }}
                      className="p-1 rounded bg-violet-600 hover:bg-violet-500 text-zinc-100"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowNewProjInput(true)}
                    className="w-full flex items-center space-x-1.5 px-2 py-1 text-[10px] text-zinc-500 hover:text-zinc-300 font-mono font-bold"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Create Project</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Nav List */}
      <nav className="flex-1 px-3 py-5 space-y-6 overflow-y-auto">
        {navGroups.map((group) => (
          <div key={group.title} className="space-y-1">
            <div className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest px-2.5 mb-2 font-semibold">
              {group.title}
            </div>
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
              
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "flex items-center space-x-3 px-2.5 py-1.5 rounded-lg text-xs font-semibold font-sans transition-all",
                    isActive 
                      ? "bg-[#111] border border-white/5 text-white shadow-sm" 
                      : "text-zinc-400 hover:text-zinc-200 border border-transparent hover:bg-white/[0.03]"
                  )}
                >
                  <Icon className={cn("h-4 w-4", isActive ? "text-white" : "text-zinc-500")} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Logs Usage Monitor */}
      <div className="px-3 py-3 border-t border-white/5 bg-[#050505]">
        <div className="rounded-xl border border-white/5 bg-[#0a0a0a] p-3 space-y-3 relative overflow-hidden group">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-white/[0.03] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
          
          <div className="flex items-center justify-between relative z-10">
            <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest font-bold">Logs Usage</span>
            <span className="text-[9px] font-mono text-zinc-400 bg-[#111] border border-white/5 px-1.5 py-0.5 rounded">{billingPlan}</span>
          </div>
          
          <div className="flex items-center justify-between space-x-2 relative z-10">
            <div className="flex items-center space-x-1.5">
              <Server className="h-3.5 w-3.5 text-zinc-400" />
              <span className="text-[10px] font-mono text-zinc-300 font-bold truncate">
                {logsIngestedCount.toLocaleString()}
              </span>
            </div>
            <span className="text-[9px] font-mono text-zinc-600">
              / {billingPlan === "Free" ? "150K" : billingPlan === "Pro" ? "5M" : "50M"}
            </span>
          </div>

          <div className="h-1.5 w-full bg-[#111] rounded-full overflow-hidden border border-white/5 relative z-10">
            <div 
              className={cn(
                "h-full rounded-full transition-all duration-1000",
                (logsIngestedCount / (billingPlan === "Free" ? 150000 : billingPlan === "Pro" ? 5000000 : 50000000)) > 0.85 ? "bg-rose-500" : "bg-white"
              )} 
              style={{ width: `${Math.min(100, (logsIngestedCount / (billingPlan === "Free" ? 150000 : billingPlan === "Pro" ? 5000000 : 50000000)) * 100)}%` }} 
            />
          </div>
        </div>
      </div>

      {/* User Profile Card */}
      {user && (
        <div className="px-3 py-3 border-t border-zinc-900 flex items-center justify-between space-x-3 bg-zinc-950/40 select-none shrink-0">
          <div className="flex items-center space-x-2.5 min-w-0">
            {user.avatar_url ? (
              <img 
                src={user.avatar_url} 
                alt="user avatar" 
                className="h-7 w-7 rounded-full bg-zinc-900 border border-zinc-800" 
              />
            ) : (
              <div className="h-7 w-7 rounded-full bg-violet-600/10 border border-violet-500/25 text-violet-400 font-mono font-bold text-[10px] flex items-center justify-center uppercase shrink-0">
                {user.email.substring(0, 2)}
              </div>
            )}
            <div className="flex flex-col min-w-0">
              <span className="text-[10px] font-semibold text-zinc-300 font-mono truncate max-w-[120px]" title={user.email}>
                {user.email}
              </span>
              <span className="text-[8px] font-mono text-zinc-500 capitalize">
                {user.provider} Auth
              </span>
            </div>
          </div>
          
          <button
            onClick={() => signOut()}
            title="Sign Out Session"
            className="p-1.5 rounded hover:bg-zinc-900 text-zinc-500 hover:text-rose-400 transition-colors cursor-pointer shrink-0"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </aside>
  );
}
