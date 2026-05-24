"use client";

import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { supabase, isSupabaseAvailable } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";

/**
 * Wraps a Supabase write thenable and handles errors gracefully.
 * - RLS violations return `{}` (empty error object) or code 42501 — silently ignored
 *   since localStorage is already written as the source of truth.
 * - Other errors are logged with full detail for debugging.
 */
async function supabaseWrite(
  operation: PromiseLike<{ error: any }>,
  label: string
): Promise<void> {
  try {
    const { error } = await operation;
    if (!error) return;

    const msg: string = error?.message || "";
    const code: string = error?.code || "";
    const isRls =
      code === "42501" ||
      msg.toLowerCase().includes("row-level security") ||
      msg.toLowerCase().includes("permission denied") ||
      msg.toLowerCase().includes("policy") ||
      (typeof error === "object" && Object.keys(error).length === 0); // empty {} — classic RLS block

    if (isRls) {
      // Tables exist but RLS is blocking — app works fine via localStorage
      console.warn(`[Supabase] ${label}: RLS blocked write (run schema SQL to fix policies). Continuing with localStorage.`);
    } else {
      console.error(`[Supabase] ${label} error:`, error);
    }
  } catch (e) {
    console.error(`[Supabase] ${label} exception:`, e);
  }
}





export type ScenarioType = "HEALTHY" | "DB_POOL_EXHAUSTED" | "CHECKOUT_SPIKE" | "AUTH_LATENCY";

export interface LogEntry {
  id: string;
  timestamp: string;
  method: "GET" | "POST" | "PUT" | "DELETE";
  path: string;
  statusCode: number;
  responseTime: number;
  service: string;
  message: string;
}

export interface ChartDataPoint {
  time: string;
  latency: number;
  errorRate: number;
  requests: number;
}

export interface IncidentEvent {
  id: string;
  time: string;
  event: string;
  status: "critical" | "warning" | "info" | "success";
}

export interface AIAnalysisType {
  rootCause: string;
  severity: "Critical" | "Warning" | "Healthy" | "High";
  affectedServices: string;
  suggestedFix: string;
  confidence: number;
  groupings: { title: string; count: number; sample: string }[];
}

export interface ChatMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
}

export interface Organization {
  id: string;
  name: string;
}

export interface Project {
  id: string;
  name: string;
  api_key: string;
  org_id: string;
}

export interface OrgMember {
  id: string;
  org_id: string;
  email: string;
  role: "Owner" | "Admin" | "Developer" | "Viewer";
  status: "active" | "pending";
  created_at: string;
}

export interface AlertPolicy {
  id: string;
  name: string;
  metric: "latency" | "error_rate" | "active_incidents";
  threshold: number;
  channel: "Slack" | "Email" | "Webhook";
  enabled: boolean;
}

interface SimulationContextProps {
  scenario: ScenarioType;
  setScenario: (sc: ScenarioType) => void;
  logs: LogEntry[];
  chartData: ChartDataPoint[];
  stats: {
    uptime: string;
    responseTime: number;
    errorRate: string;
    activeIncidents: number;
    status: "Healthy" | "Warning" | "Critical";
  };
  aiAnalysis: AIAnalysisType;
  timeline: IncidentEvent[];
  chatMessages: ChatMessage[];
  sendChatMessage: (text: string) => void;
  clearChat: () => void;
  isLiveMode: boolean;
  dbStatus: "connected" | "disconnected" | "missing-tables";
  organizations: Organization[];
  projects: Project[];
  members: OrgMember[];
  activeOrg: Organization | null;
  setActiveOrg: (org: Organization | null) => void;
  activeProject: Project | null;
  setActiveProject: (proj: Project | null) => void;
  createOrganization: (name: string) => Promise<void>;
  deleteOrganization: (id: string) => Promise<void>;
  updateOrganization: (id: string, name: string) => Promise<void>;
  createProject: (name: string) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  updateProject: (id: string, name: string) => Promise<void>;
  addMember: (email: string, role: string) => Promise<void>;
  removeMember: (id: string) => Promise<void>;
  acceptInvite: (id: string) => Promise<void>;
  declineInvite: (id: string) => Promise<void>;
  pendingInvites: OrgMember[];
  alertPolicies: AlertPolicy[];
  createAlertPolicy: (policy: Omit<AlertPolicy, "id">) => void;
  deleteAlertPolicy: (id: string) => void;
  toggleAlertPolicy: (id: string) => void;
  billingPlan: "Free" | "Pro" | "Enterprise";
  setBillingPlan: (plan: "Free" | "Pro" | "Enterprise") => void;
  logsIngestedCount: number;
  runDiagnostics: () => Promise<any>;
  isDiagnosing: boolean;
}

const SimulationContext = createContext<SimulationContextProps | undefined>(undefined);

export const SimulationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [dbStatus, setDbStatus] = useState<"connected" | "disconnected" | "missing-tables">(
    isSupabaseAvailable ? "connected" : "disconnected"
  );

  // Organizations & Projects State
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [members, setMembers] = useState<OrgMember[]>([]);
  const [activeOrg, setActiveOrg] = useState<Organization | null>(null);
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  // Enterprise SaaS Alert Policies & Billing State
  const [alertPolicies, setAlertPolicies] = useState<AlertPolicy[]>([]);
  const [billingPlan, setBillingPlan] = useState<"Free" | "Pro" | "Enterprise">("Free");
  const [logsIngestedCount, setLogsIngestedCount] = useState<number>(142380);

  const [stats, setStats] = useState<{
    uptime: string;
    responseTime: number;
    errorRate: string;
    activeIncidents: number;
    status: "Healthy" | "Warning" | "Critical";
  }>({
    uptime: "100.00%",
    responseTime: 45,
    errorRate: "0.0%",
    activeIncidents: 0,
    status: "Healthy",
  });

  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysisType>({
    rootCause: "System nominal, no faults detected",
    severity: "Healthy",
    affectedServices: "None",
    suggestedFix: "No intervention needed. Continue normal telemetry monitoring.",
    confidence: 100,
    groupings: [],
  });

  const [timeline, setTimeline] = useState<IncidentEvent[]>([]);

  // Derive scenario dynamically from active analysis to keep UI states backward compatible
  const scenario: ScenarioType = 
    aiAnalysis.severity === "Healthy" 
      ? "HEALTHY" 
      : aiAnalysis.rootCause.toLowerCase().includes("pool") 
        ? "DB_POOL_EXHAUSTED" 
        : aiAnalysis.rootCause.toLowerCase().includes("stripe") 
          ? "CHECKOUT_SPIKE" 
          : "AUTH_LATENCY";

  const setScenario = (sc: ScenarioType) => {
    if (sc === "HEALTHY") {
      setAiAnalysis({
        rootCause: "System nominal, no faults detected",
        severity: "Healthy",
        affectedServices: "None",
        suggestedFix: "No intervention needed. Continue normal telemetry monitoring.",
        confidence: 100,
        groupings: [],
      });
      // Actually resolve the outage by removing error/latency logs
      setLogs((prev) => prev.filter(l => l.statusCode < 400 && l.responseTime < 1000));
    } else if (sc === "DB_POOL_EXHAUSTED") {
      setAiAnalysis({
        rootCause: "Database Connection Pool Exhaustion",
        severity: "Critical",
        affectedServices: "Postgres, Auth-Service",
        suggestedFix: "Increase PRISMA_CONNECTION_LIMIT or scale PgBouncer immediately.",
        confidence: 96,
        groupings: [{ title: "503 Service Unavailable", count: 42, sample: "connection timeout" }],
      });
      setStats(prev => ({ ...prev, status: "Critical", errorRate: "4.2%", activeIncidents: 1, responseTime: 1250 }));
    } else if (sc === "CHECKOUT_SPIKE") {
      setAiAnalysis({
        rootCause: "Checkout API Spike",
        severity: "Warning",
        affectedServices: "Checkout-Service, Stripe-Webhooks",
        suggestedFix: "Enable rate limiting on /api/checkout and scale checkout pods.",
        confidence: 88,
        groupings: [{ title: "429 Too Many Requests", count: 120, sample: "rate limit exceeded" }],
      });
      setStats(prev => ({ ...prev, status: "Warning", errorRate: "1.8%", activeIncidents: 1, responseTime: 850 }));
    } else if (sc === "AUTH_LATENCY") {
      setAiAnalysis({
        rootCause: "Auth Cache Latency",
        severity: "Warning",
        affectedServices: "Auth-Service, Redis",
        suggestedFix: "Investigate Redis cache hit ratio. Possible cache eviction storm.",
        confidence: 92,
        groupings: [{ title: "High Latency > 1s", count: 25, sample: "cache miss" }],
      });
      setStats(prev => ({ ...prev, status: "Warning", errorRate: "0.5%", activeIncidents: 1, responseTime: 2100 }));
    }
  };

  const activeProjectRef = useRef<Project | null>(null);
  activeProjectRef.current = activeProject;

  const { user } = useAuth();
  const [pendingInvites, setPendingInvites] = useState<OrgMember[]>([]);

  // Initialize Default Organizations & Projects
  useEffect(() => {
    // Only load if we have a user
    if (!user) return;

    const filterByUser = (orgs: Organization[], projs: Project[], mems: OrgMember[]) => {
      // Find all org IDs where user is an active member
      const userActiveMems = mems.filter(m => m.email === user.email && m.status !== "pending");
      const userPendingMems = mems.filter(m => m.email === user.email && m.status === "pending");
      
      const allowedOrgIds = new Set(userActiveMems.map(m => m.org_id));

      const filteredOrgs = orgs.filter(o => allowedOrgIds.has(o.id));
      const filteredProjs = projs.filter(p => allowedOrgIds.has(p.org_id));
      
      return { filteredOrgs, filteredProjs, userPendingMems };
    };

    const loadLocalData = () => {
      const localOrgs = localStorage.getItem("pp_organizations");
      const localProjs = localStorage.getItem("pp_projects");
      const localMembers = localStorage.getItem("pp_members");
      const localAlerts = localStorage.getItem("pp_alerts");
      const localPlan = localStorage.getItem("pp_billing_plan");

      const allOrgs = localOrgs ? JSON.parse(localOrgs) : [];
      const allProjs = localProjs ? JSON.parse(localProjs) : [];
      const allMems = localMembers ? JSON.parse(localMembers) : [];
      
      const { filteredOrgs, filteredProjs, userPendingMems } = filterByUser(allOrgs, allProjs, allMems);

      const defaultAlerts: AlertPolicy[] = [
        { id: "ap-1", name: "Spike in Gateway Latency", metric: "latency", threshold: 1000, channel: "Slack", enabled: true },
        { id: "ap-2", name: "Checkout Service Outage", metric: "error_rate", threshold: 5, channel: "Webhook", enabled: true },
        { id: "ap-3", name: "System Stability Alert", metric: "active_incidents", threshold: 1, channel: "Email", enabled: false }
      ];
      const alerts = localAlerts ? JSON.parse(localAlerts) : defaultAlerts;
      const plan = (localPlan as any) || "Free";

      setOrganizations(filteredOrgs);
      setProjects(filteredProjs);
      setMembers(allMems); // Store all mems so we know who is in the orgs
      setPendingInvites(userPendingMems);
      setAlertPolicies(alerts);
      setBillingPlan(plan);

      if (filteredOrgs.length > 0) {
        setActiveOrg(filteredOrgs[0]);
        const orgProjs = filteredProjs.filter((p: any) => p.org_id === filteredOrgs[0].id);
        if (orgProjs.length > 0) {
          setActiveProject(orgProjs[0]);
        }
      } else {
        setActiveOrg(null);
        setActiveProject(null);
      }
    };

    if (isSupabaseAvailable && supabase) {
      // Fetch everything, check for missing relations/tables
      Promise.all([
        supabase.from("organizations").select("*"),
        supabase.from("projects").select("*"),
        supabase.from("org_members").select("*")
      ]).then(([orgRes, projRes, memberRes]) => {
        if (orgRes.error || projRes.error || (memberRes && memberRes.error)) {
          console.warn("Supabase tables missing or degraded. Initializing with local storage.");
          loadLocalData();
        } else {
          const allOrgs = orgRes.data && orgRes.data.length > 0 ? orgRes.data : [];
          const allProjs = projRes.data && projRes.data.length > 0 ? projRes.data : [];
          const allMems = memberRes.data && memberRes.data.length > 0 ? memberRes.data : [];

          const { filteredOrgs, filteredProjs, userPendingMems } = filterByUser(allOrgs, allProjs, allMems);

          setOrganizations(filteredOrgs);
          setProjects(filteredProjs);
          setMembers(allMems);
          setPendingInvites(userPendingMems);

          // Always load non-Supabase synced state (Alerts and Billing Plan)
          const localAlerts = localStorage.getItem("pp_alerts");
          if (localAlerts) {
            try { setAlertPolicies(JSON.parse(localAlerts)); } catch (e) {}
          }
          const localPlan = localStorage.getItem("pp_billing_plan");
          if (localPlan) {
            setBillingPlan(localPlan as "Free" | "Pro" | "Enterprise");
          }

          if (filteredOrgs.length > 0) {
            // Check if activeOrg was already set correctly, else set first
            setActiveOrg(prev => (prev && filteredOrgs.find(o => o.id === prev.id)) ? prev : filteredOrgs[0]);
            const currentOrgId = activeOrgRef.current?.id || filteredOrgs[0].id;
            const orgProjs = filteredProjs.filter((p: any) => p.org_id === currentOrgId);
            if (orgProjs.length > 0) {
              setActiveProject(prev => (prev && orgProjs.find(p => p.id === prev.id)) ? prev : orgProjs[0]);
            } else {
              setActiveProject(null);
            }
          } else {
            setActiveOrg(null);
            setActiveProject(null);
          }

          // Back up database copies locally
          localStorage.setItem("pp_organizations", JSON.stringify(allOrgs));
          localStorage.setItem("pp_projects", JSON.stringify(allProjs));
          localStorage.setItem("pp_members", JSON.stringify(allMems));
        }
      }).catch((e) => {
        console.error("Supabase load exception, switching to LocalStorage", e);
        loadLocalData();
      });
    } else {
      loadLocalData();
    }
  }, [user]); // Re-run when user changes

  const activeOrgRef = useRef<Organization | null>(null);
  activeOrgRef.current = activeOrg;

  // Sync Welcome Message when project changes
  useEffect(() => {
    if (!activeProject) return;
    setChatMessages([
      {
        id: "sys-1",
        sender: "ai",
        text: `PulsePilot AI Agent online. Active Project: **${activeProject.name}**. Ingestion mode: **${isSupabaseAvailable ? "SUPABASE_ACTIVE" : "LOCAL_EMULATOR"}**. Send requests from your instrumented SDK clients to stream live metrics.`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
  }, [activeProject]);

  // Load telemetry logs & setup subscription when active project changes
  useEffect(() => {
    if (!activeProject) return;

    setLogs([]);

    const fetchLogs = () => {
      fetch(`/api/telemetry?projectId=${encodeURIComponent(activeProject.id)}&apiKey=${encodeURIComponent(activeProject.api_key)}&limit=30`)
        .then((res) => res.json())
        .then((resData) => {
          if (resData.mode === "missing-tables") {
            setDbStatus("missing-tables");
          } else {
            setDbStatus(resData.mode === "supabase-live" ? "connected" : "disconnected");
            if (resData.success && resData.logs) {
              const mappedLogs: LogEntry[] = resData.logs.map((item: any) => ({
                id: item.id,
                timestamp: item.timestamp,
                method: item.method as any,
                path: item.path,
                statusCode: item.status_code,
                responseTime: item.response_time,
                service: item.service,
                message: item.message,
              }));
              setLogs(mappedLogs);
            }
          }
        })
        .catch(() => {
          setDbStatus("disconnected");
        });
    };

    fetchLogs();
    const interval = setInterval(fetchLogs, 4000);

    // PostgreSQL WebSockets Realtime Subscription
    let channel: any = null;
    if (isSupabaseAvailable && supabase) {
      channel = supabase
        .channel(`logs-${activeProject.id}`)
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "telemetry_logs" },
          (payload) => {
            const row = payload.new as any;
            if (row.project_id === activeProjectRef.current?.id) {
              const logEntry: LogEntry = {
                id: row.id,
                timestamp: row.timestamp,
                method: row.method,
                path: row.path,
                statusCode: row.status_code,
                responseTime: row.response_time,
                service: row.service,
                message: row.message,
              };
              setLogs((prev) => [logEntry, ...prev].slice(0, 50));
            }
          }
        )
        .subscribe();
    }

    return () => {
      clearInterval(interval);
      if (channel) {
        supabase?.removeChannel(channel);
      }
    };
  }, [activeProject]);

  const [isDiagnosing, setIsDiagnosing] = useState(false);

  // Manual trigger for dynamic AI analysis from Groq / heuristics API
  const runDiagnostics = async (): Promise<any> => {
    if (!activeProject) return null;
    setIsDiagnosing(true);

    try {
      const res = await fetch("/api/ai/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId: activeProject.id, billingPlan }),
      });
      const data = await res.json();
      
      if (data.success && data.analysis) {
        setAiAnalysis(data.analysis);
        
        // Sync timeline
        if (data.analysis.severity !== "Healthy") {
          setTimeline([
            { id: "e1", time: "Just Now", event: `Spike in response errors identified: ${data.analysis.rootCause}`, status: "critical" },
            { id: "e2", time: "Just Now", event: `AI Diagnostics identified impacted services: ${data.analysis.affectedServices}`, status: "warning" },
            { id: "e3", time: "Just Now", event: `Suggested Fix: ${data.analysis.suggestedFix.substring(0, 80)}...`, status: "success" }
          ]);
        } else {
          setTimeline([
            { id: "e1", time: "Just Now", event: "All telemetry logs within SLA limits", status: "success" },
            { id: "e2", time: "Just Now", event: "Baseline model calibrated for all microservices", status: "success" },
          ]);
        }
        return data.analysis;
      }
      return null;
    } catch (e) {
      console.error("Failed to fetch diagnostics:", e);
      return null;
    } finally {
      setIsDiagnosing(false);
    }
  };

  // Dynamically compute stats from logs array
  useEffect(() => {
    if (logs.length === 0) {
      setStats({
        uptime: "100.00%",
        responseTime: 45,
        errorRate: "0.00%",
        activeIncidents: 0,
        status: "Healthy",
      });
      return;
    }

    const totalLogs = logs.length;
    const errorLogs = logs.filter((l) => l.statusCode >= 400).length;
    const avgResponseTime = Math.round(
      logs.reduce((acc, l) => acc + l.responseTime, 0) / totalLogs
    );
    const errorPct = (errorLogs / totalLogs) * 100;
    const uptimePct = 100 - errorPct;

    let status: "Healthy" | "Warning" | "Critical" = "Healthy";
    if (errorPct > 10) status = "Critical";
    else if (errorPct > 1) status = "Warning";

    setStats({
      uptime: `${uptimePct.toFixed(2)}%`,
      responseTime: avgResponseTime,
      errorRate: `${errorPct.toFixed(2)}%`,
      activeIncidents: errorLogs > 0 ? 1 : 0,
      status,
    });
  }, [logs]);

  // Dynamically compile chart details
  useEffect(() => {
    if (logs.length === 0) {
      setChartData([]);
      return;
    }

    // Group logs by time intervals (seconds or minutes depending on count)
    const points: ChartDataPoint[] = [];
    const reversedLogs = [...logs].reverse();
    
    // Split logs into 10 chunks to draw the timeline path
    const chunkSize = Math.max(1, Math.ceil(reversedLogs.length / 10));
    for (let i = 0; i < reversedLogs.length; i += chunkSize) {
      const chunk = reversedLogs.slice(i, i + chunkSize);
      const total = chunk.length;
      const errors = chunk.filter((l) => l.statusCode >= 400).length;
      const avgLat = Math.round(chunk.reduce((acc, l) => acc + l.responseTime, 0) / total);
      
      const logDate = new Date(chunk[total - 1].timestamp);
      const timeStr = logDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      
      points.push({
        time: timeStr,
        latency: avgLat,
        errorRate: (errors / total) * 100,
        requests: total * 5 + Math.floor(Math.random() * 15),
      });
    }
    setChartData(points);
  }, [logs]);

  // Create Organization
  const createOrganization = async (name: string) => {
    if (!user) return;
    const id = "org-" + Math.random().toString(36).substring(5);
    const newOrg: Organization = { id, name };

    const newMember: OrgMember = {
      id: "m-" + Math.random().toString(36).substring(5),
      org_id: id,
      email: user.email,
      role: "Owner",
      status: "active",
      created_at: new Date().toISOString()
    };

    const updatedOrgs = [...organizations, newOrg];
    const updatedMembers = [...members, newMember];
    
    setOrganizations(updatedOrgs);
    setMembers(updatedMembers);
    
    if (typeof window !== "undefined") {
      localStorage.setItem("pp_organizations", JSON.stringify(updatedOrgs));
      localStorage.setItem("pp_members", JSON.stringify(updatedMembers));
    }
    setActiveOrg(newOrg);

    if (isSupabaseAvailable && supabase) {
      await Promise.all([
        supabaseWrite(supabase.from("organizations").insert([newOrg]), "createOrganization"),
        supabaseWrite(supabase.from("org_members").insert([newMember]), "createOrgOwnerMember")
      ]);
    }
  };

  // Delete Organization
  const deleteOrganization = async (id: string) => {
    if (!user) return;
    const userRole = members.find(m => m.org_id === id && m.email === user.email)?.role;
    if (userRole !== "Owner") {
      alert("Only the Owner can delete this organization.");
      return;
    }

    const updatedOrgs = organizations.filter(o => o.id !== id);
    setOrganizations(updatedOrgs);
    if (typeof window !== "undefined") {
      localStorage.setItem("pp_organizations", JSON.stringify(updatedOrgs));
    }

    const updatedProjs = projects.filter(p => p.org_id !== id);
    setProjects(updatedProjs);
    if (typeof window !== "undefined") {
      localStorage.setItem("pp_projects", JSON.stringify(updatedProjs));
    }

    const updatedMembers = members.filter(m => m.org_id !== id);
    setMembers(updatedMembers);
    if (typeof window !== "undefined") {
      localStorage.setItem("pp_members", JSON.stringify(updatedMembers));
    }

    if (activeOrg?.id === id) {
      if (updatedOrgs.length > 0) {
        setActiveOrg(updatedOrgs[0]);
        const orgProjs = updatedProjs.filter(p => p.org_id === updatedOrgs[0].id);
        setActiveProject(orgProjs.length > 0 ? orgProjs[0] : null);
      } else {
        setActiveOrg(null);
        setActiveProject(null);
      }
    }

    if (isSupabaseAvailable && supabase) {
      await supabaseWrite(supabase.from("organizations").delete().eq("id", id), "deleteOrganization");
    }
  };

  // Update Organization
  const updateOrganization = async (id: string, name: string) => {
    const updatedOrgs = organizations.map(o => o.id === id ? { ...o, name } : o);
    setOrganizations(updatedOrgs);
    if (typeof window !== "undefined") {
      localStorage.setItem("pp_organizations", JSON.stringify(updatedOrgs));
    }

    if (activeOrg?.id === id) {
      setActiveOrg({ ...activeOrg, name });
    }

    if (isSupabaseAvailable && supabase) {
      await supabaseWrite(supabase.from("organizations").update({ name }).eq("id", id), "updateOrganization");
    }
  };

  // Create Project
  const createProject = async (name: string) => {
    if (!activeOrg) return;
    const id = "proj-" + Math.random().toString(36).substring(5);
    const key = "pp_key_" + Math.random().toString(36).substring(2, 10) + "_" + Math.random().toString(36).substring(2, 6);
    const newProj: Project = { id, name, api_key: key, org_id: activeOrg.id };

    const updatedProjs = [...projects, newProj];
    setProjects(updatedProjs);
    if (typeof window !== "undefined") {
      localStorage.setItem("pp_projects", JSON.stringify(updatedProjs));
    }
    setActiveProject(newProj);

    if (isSupabaseAvailable && supabase) {
      await supabaseWrite(supabase.from("projects").insert([newProj]), "createProject");
    }
  };

  // Delete Project
  const deleteProject = async (id: string) => {
    const updatedProjs = projects.filter(p => p.id !== id);
    setProjects(updatedProjs);
    if (typeof window !== "undefined") {
      localStorage.setItem("pp_projects", JSON.stringify(updatedProjs));
    }

    if (activeProject?.id === id) {
      const orgProjs = updatedProjs.filter(p => p.org_id === activeOrg?.id);
      setActiveProject(orgProjs.length > 0 ? orgProjs[0] : null);
    }

    if (isSupabaseAvailable && supabase) {
      await supabaseWrite(supabase.from("projects").delete().eq("id", id), "deleteProject");
    }
  };

  // Update Project
  const updateProject = async (id: string, name: string) => {
    const updatedProjs = projects.map(p => p.id === id ? { ...p, name } : p);
    setProjects(updatedProjs);
    if (typeof window !== "undefined") {
      localStorage.setItem("pp_projects", JSON.stringify(updatedProjs));
    }

    if (activeProject?.id === id) {
      setActiveProject({ ...activeProject, name });
    }

    if (isSupabaseAvailable && supabase) {
      await supabaseWrite(supabase.from("projects").update({ name }).eq("id", id), "updateProject");
    }
  };

  // Add Member
  const addMember = async (email: string, role: string) => {
    if (!activeOrg) return;
    const newMember: OrgMember = {
      id: "m-" + Math.random().toString(36).substring(5),
      org_id: activeOrg.id,
      email,
      role: role as any,
      status: "pending", // Invites are pending by default
      created_at: new Date().toISOString()
    };

    const updatedMembers = [...members, newMember];
    setMembers(updatedMembers);
    if (typeof window !== "undefined") {
      localStorage.setItem("pp_members", JSON.stringify(updatedMembers));
    }

    if (isSupabaseAvailable && supabase) {
      await supabaseWrite(supabase.from("org_members").insert([newMember]), "addMember");
    }
  };

  // Accept Invite
  const acceptInvite = async (id: string) => {
    const updatedMembers = members.map(m => m.id === id ? { ...m, status: "active" as const } : m);
    setMembers(updatedMembers);
    if (user) {
      setPendingInvites(updatedMembers.filter(m => m.email === user.email && m.status === "pending"));
      // Force a reload of organizations to include the newly accepted org
      const userActiveMems = updatedMembers.filter(m => m.email === user.email && m.status !== "pending");
      const allowedOrgIds = new Set(userActiveMems.map(m => m.org_id));
      const localOrgs = localStorage.getItem("pp_organizations");
      const allOrgs = localOrgs ? JSON.parse(localOrgs) : [];
      setOrganizations(allOrgs.filter((o: any) => allowedOrgIds.has(o.id)));
    }
    
    if (typeof window !== "undefined") {
      localStorage.setItem("pp_members", JSON.stringify(updatedMembers));
    }

    if (isSupabaseAvailable && supabase) {
      await supabaseWrite(supabase.from("org_members").update({ status: "active" }).eq("id", id), "acceptInvite");
    }
  };

  // Decline Invite
  const declineInvite = async (id: string) => {
    const updatedMembers = members.filter(m => m.id !== id);
    setMembers(updatedMembers);
    if (user) {
      setPendingInvites(updatedMembers.filter(m => m.email === user.email && m.status === "pending"));
    }
    
    if (typeof window !== "undefined") {
      localStorage.setItem("pp_members", JSON.stringify(updatedMembers));
    }

    if (isSupabaseAvailable && supabase) {
      await supabaseWrite(supabase.from("org_members").delete().eq("id", id), "declineInvite");
    }
  };

  // Remove Member
  const removeMember = async (id: string) => {
    const updatedMembers = members.filter(m => m.id !== id);
    setMembers(updatedMembers);
    if (typeof window !== "undefined") {
      localStorage.setItem("pp_members", JSON.stringify(updatedMembers));
    }

    if (isSupabaseAvailable && supabase) {
      await supabaseWrite(supabase.from("org_members").delete().eq("id", id), "removeMember");
    }
  };

  // Enterprise Alert Policy Management
  const createAlertPolicy = (policy: Omit<AlertPolicy, "id">) => {
    const newPolicy: AlertPolicy = {
      ...policy,
      id: "ap-" + Math.random().toString(36).substring(5)
    };
    const updated = [...alertPolicies, newPolicy];
    setAlertPolicies(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("pp_alerts", JSON.stringify(updated));
    }
  };

  const deleteAlertPolicy = (id: string) => {
    const updated = alertPolicies.filter(p => p.id !== id);
    setAlertPolicies(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("pp_alerts", JSON.stringify(updated));
    }
  };

  const toggleAlertPolicy = (id: string) => {
    const updated = alertPolicies.map(p => p.id === id ? { ...p, enabled: !p.enabled } : p);
    setAlertPolicies(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("pp_alerts", JSON.stringify(updated));
    }
  };

  // Billing Plans Manager
  const updateBillingPlan = (plan: "Free" | "Pro" | "Enterprise") => {
    setBillingPlan(plan);
    if (typeof window !== "undefined") {
      localStorage.setItem("pp_billing_plan", plan);
    }
  };

  // Chat agent logic
  const sendChatMessage = (text: string) => {
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: Math.random().toString(),
      sender: "user",
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setChatMessages((prev) => [...prev, userMsg]);

    setTimeout(async () => {
      try {
        const response = await fetch("/api/ai/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text,
            aiAnalysis,
            stats,
            billingPlan,
            activeProject,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          const aiMsg: ChatMessage = {
            id: Math.random().toString(),
            sender: "ai",
            text: data.reply || "No response received.",
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          };
          setChatMessages((prev) => [...prev, aiMsg]);
        } else {
          throw new Error("Chat request failed");
        }
      } catch (e) {
        console.error("AI Chat failed:", e);
        const aiMsg: ChatMessage = {
          id: Math.random().toString(),
          sender: "ai",
          text: "I'm sorry, I'm currently experiencing technical difficulties. Please try again later.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };
        setChatMessages((prev) => [...prev, aiMsg]);
      }
    }, 500);
  };

  const clearChat = () => {
    setChatMessages([
      {
        id: "sys-2",
        sender: "ai",
        text: `Chat logs cleared. PulsePilot AI is ready. (Active Project: **${activeProject ? activeProject.name : "None"}**).`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
  };

  return (
    <SimulationContext.Provider
      value={{
        scenario,
        setScenario,
        logs,
        chartData,
        stats,
        aiAnalysis,
        timeline,
        chatMessages,
        sendChatMessage,
        clearChat,
        isLiveMode: isSupabaseAvailable,
        dbStatus,
        organizations,
        projects,
        members,
        activeOrg,
        setActiveOrg,
        activeProject,
        setActiveProject,
        createOrganization,
        deleteOrganization,
        updateOrganization,
        createProject,
        deleteProject,
        updateProject,
        addMember,
        removeMember,
        acceptInvite,
        declineInvite,
        pendingInvites,
        alertPolicies,
        createAlertPolicy,
        deleteAlertPolicy,
        toggleAlertPolicy,
        billingPlan,
        setBillingPlan: updateBillingPlan,
        logsIngestedCount,
        runDiagnostics,
        isDiagnosing
      }}
    >
      {children}
    </SimulationContext.Provider>
  );
};

export const useSimulation = () => {
  const context = useContext(SimulationContext);
  if (!context) {
    throw new Error("useSimulation must be used within a SimulationProvider");
  }
  return context;
};

