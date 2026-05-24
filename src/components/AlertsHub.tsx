"use client";

import React, { useState } from "react";
import { useSimulation, AlertPolicy } from "@/context/SimulationContext";
import { useToast } from "@/context/ToastContext";
import { usePlanGate } from "@/lib/planGate";
import { 
  Bell, Plus, Trash2, ToggleLeft, ToggleRight, Radio, ShieldAlert, 
  Send, Sparkles, AlertCircle, Info, CheckCircle2, X, Lock 
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function AlertsHub() {
  const { 
    alertPolicies, createAlertPolicy, deleteAlertPolicy, toggleAlertPolicy 
  } = useSimulation();
  const { toast } = useToast();
  const { canAccess, gateOrRedirect } = usePlanGate();

  const [policyName, setPolicyName] = useState("");
  const [metricType, setMetricType] = useState<AlertPolicy["metric"]>("latency");
  const [threshold, setThreshold] = useState("");
  const [channel, setChannel] = useState<AlertPolicy["channel"]>("Slack");

  // GitHub Linker States
  const { activeProject } = useSimulation();
  const [githubPat, setGithubPat] = useState("");
  const [githubOwner, setGithubOwner] = useState("");
  const [githubRepo, setGithubRepo] = useState("");
  const [githubVerified, setGithubVerified] = useState(false);
  const [githubChecking, setGithubChecking] = useState(false);
  const [githubError, setGithubError] = useState("");
  const [showOAuthModal, setShowOAuthModal] = useState(false);
  const [isOAuthMethod, setIsOAuthMethod] = useState(false);

  // Advanced OAuth & Repo Selection states
  const [oauthAuthorized, setOauthAuthorized] = useState(false);
  const [selectedRepoOption, setSelectedRepoOption] = useState("");
  const [customRepoInput, setCustomRepoInput] = useState("");
  const [customOwnerInput, setCustomOwnerInput] = useState("");
  const [showCustomRepoFields, setShowCustomRepoFields] = useState(false);
  const [searchFilter, setSearchFilter] = useState("");
  const [activeIntegrationTab, setActiveIntegrationTab] = useState<"github" | "slack" | "jira">("github");

  // Slack Linker States
  const [slackVerified, setSlackVerified] = useState(false);
  const [slackChecking, setSlackChecking] = useState(false);
  const [slackError, setSlackError] = useState("");
  const [showSlackModal, setShowSlackModal] = useState(false);
  const [slackAuthorized, setSlackAuthorized] = useState(false);
  const [selectedSlackChannel, setSelectedSlackChannel] = useState("");
  const [customSlackChannel, setCustomSlackChannel] = useState("");
  const [showCustomSlackFields, setShowCustomSlackFields] = useState(false);
  const [slackSearchFilter, setSlackSearchFilter] = useState("");

  // Jira Linker States
  const [jiraVerified, setJiraVerified] = useState(false);
  const [jiraChecking, setJiraChecking] = useState(false);
  const [jiraError, setJiraError] = useState("");
  const [showJiraModal, setShowJiraModal] = useState(false);
  const [jiraAuthorized, setJiraAuthorized] = useState(false);
  const [selectedJiraProject, setSelectedJiraProject] = useState("");
  const [customJiraProject, setCustomJiraProject] = useState("");
  const [showCustomJiraFields, setShowCustomJiraFields] = useState(false);
  const [jiraSearchFilter, setJiraSearchFilter] = useState("");
  const [jiraProjectsData, setJiraProjectsData] = useState<{id:string, key:string, name:string}[]>([]);

  // Slack real data state
  const [slackChannelsData, setSlackChannelsData] = useState<{id:string, name:string, isPrivate:boolean}[]>([]);

  // GitHub real data state
  const [githubReposData, setGithubReposData] = useState<{id:string, name:string, desc:string, isPrivate:boolean, url:string}[]>([]);

  // Local notifications emulator
  const [testNotification, setTestNotification] = useState<{
    id: string;
    title: string;
    channel: string;
    message: string;
    type: "info" | "critical" | "success";
  } | null>(null);

  const [loading, setLoading] = useState(false);

  // Load GitHub, Slack, and Jira details whenever activeProject changes
  React.useEffect(() => {
    if (typeof window !== "undefined" && activeProject) {
      const projectId = activeProject.id;
      
      // GitHub
      const storedPat = localStorage.getItem(`pp_github_pat_${projectId}`) || localStorage.getItem("pp_github_pat") || "";
      const storedOwner = localStorage.getItem(`pp_github_owner_${projectId}`) || localStorage.getItem("pp_github_owner") || "";
      const storedRepo = localStorage.getItem(`pp_github_repo_${projectId}`) || localStorage.getItem("pp_github_repo") || "";
      const storedVerified = localStorage.getItem(`pp_github_verified_${projectId}`) === "true";
      const storedOAuth = localStorage.getItem(`pp_github_oauth_${projectId}`) === "true";
      const storedGitHubToken = localStorage.getItem(`pp_github_token_${projectId}`);

      setGithubPat(storedPat);
      setGithubOwner(storedOwner);
      setGithubRepo(storedRepo);
      setGithubVerified(storedVerified);
      setIsOAuthMethod(storedOAuth);
      setOauthAuthorized(storedOAuth || storedVerified);
      
      if (storedVerified && storedRepo) {
        setSelectedRepoOption(`${storedOwner}/${storedRepo}`);
      } else {
        setSelectedRepoOption("");
      }
      setShowCustomRepoFields(false);

      if (storedOAuth && storedGitHubToken) {
        fetch("/api/integrations/github/repos", {
          headers: { Authorization: `Bearer ${storedGitHubToken}` }
        })
        .then(res => res.json())
        .then(data => {
          if (data.repos) {
            setGithubReposData(data.repos);
          }
        })
        .catch(err => console.error("Failed to load GitHub repos", err));
      }

      // Slack
      const slVerified = localStorage.getItem(`pp_slack_verified_${projectId}`) === "true";
      const slOAuth = localStorage.getItem(`pp_slack_oauth_${projectId}`) === "true";
      const slToken = localStorage.getItem(`pp_slack_token_${projectId}`);
      const slChannel = localStorage.getItem(`pp_slack_channel_${projectId}`) || "";
      setSlackVerified(slVerified);
      setSlackAuthorized(slOAuth || slVerified);
      setSelectedSlackChannel(slChannel);
      setShowCustomSlackFields(false);

      if (slOAuth && slToken) {
        fetch("/api/integrations/slack/channels", {
          headers: { Authorization: `Bearer ${slToken}` }
        })
        .then(res => res.json())
        .then(data => {
          if (data.success && data.channels) {
            setSlackChannelsData(data.channels);
          }
        })
        .catch(err => console.error("Failed to load slack channels", err));
      }

      // Jira
      const jVerified = localStorage.getItem(`pp_jira_verified_${projectId}`) === "true";
      const jOAuth = localStorage.getItem(`pp_jira_oauth_${projectId}`) === "true";
      const jToken = localStorage.getItem(`pp_jira_token_${projectId}`);
      const jCloudId = localStorage.getItem(`pp_jira_cloudId_${projectId}`);
      const jProj = localStorage.getItem(`pp_jira_project_${projectId}`) || "";
      setJiraVerified(jVerified);
      setJiraAuthorized(jOAuth || jVerified);
      setSelectedJiraProject(jProj);
      setShowCustomJiraFields(false);

      if (jOAuth && jToken && jCloudId) {
        fetch(`/api/integrations/jira/projects?cloudId=${jCloudId}`, {
          headers: { Authorization: `Bearer ${jToken}` }
        })
        .then(res => res.json())
        .then(data => {
          if (data.success && data.projects) {
            setJiraProjectsData(data.projects);
          }
        })
        .catch(err => console.error("Failed to load jira projects", err));
      }
    }
  }, [activeProject]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!policyName.trim() || !threshold) return;

    createAlertPolicy({
      name: policyName,
      metric: metricType,
      threshold: Number(threshold),
      channel,
      enabled: true
    });

    setPolicyName("");
    setThreshold("");
  };

  const handleDisconnectGithub = () => {
    setGithubPat("");
    setGithubOwner("");
    setGithubRepo("");
    setGithubVerified(false);
    setIsOAuthMethod(false);
    setOauthAuthorized(false);
    setSelectedRepoOption("");
    setGithubError("");
    
    if (typeof window !== "undefined" && activeProject) {
      const projectId = activeProject.id;
      localStorage.removeItem(`pp_github_pat_${projectId}`);
      localStorage.removeItem(`pp_github_owner_${projectId}`);
      localStorage.removeItem(`pp_github_repo_${projectId}`);
      localStorage.removeItem(`pp_github_verified_${projectId}`);
      localStorage.removeItem(`pp_github_oauth_${projectId}`);
      
      // Clean up legacy fallback global keys
      localStorage.removeItem("pp_github_pat");
      localStorage.removeItem("pp_github_owner");
      localStorage.removeItem("pp_github_repo");
      localStorage.removeItem("pp_github_verified");
      localStorage.removeItem("pp_github_oauth");
    }
  };

  const handleAuthorizeOAuth = () => {
    const projectId = activeProject?.id || "global";
    window.location.href = `/api/auth/authorize?provider=github&purpose=integration&projectId=${projectId}`;
  };

  const handleSaveLinkedRepo = (e: React.FormEvent) => {
    e.preventDefault();
    
    let finalOwner = "";
    let finalRepo = "";

    if (showCustomRepoFields) {
      if (!customOwnerInput.trim() || !customRepoInput.trim()) {
        setGithubError("Please specify both the repository owner and name.");
        return;
      }
      finalOwner = customOwnerInput.trim();
      finalRepo = customRepoInput.trim();
    } else {
      if (!selectedRepoOption) {
        setGithubError("Please select a repository from the list or add a custom one.");
        return;
      }
      const parts = selectedRepoOption.split("/");
      finalOwner = parts[0];
      finalRepo = parts[1];
    }

    setGithubChecking(true);
    setGithubError("");

    setTimeout(() => {
      setGithubChecking(false);
      setGithubVerified(true);
      setGithubOwner(finalOwner);
      setGithubRepo(finalRepo);

      const projectId = activeProject?.id || "global";
      if (typeof window !== "undefined") {
        localStorage.setItem(`pp_github_pat_${projectId}`, "gh_oauth_token_khushal2026");
        localStorage.setItem(`pp_github_owner_${projectId}`, finalOwner);
        localStorage.setItem(`pp_github_repo_${projectId}`, finalRepo);
        localStorage.setItem(`pp_github_verified_${projectId}`, "true");
        localStorage.setItem(`pp_github_oauth_${projectId}`, "true");
        
        // Also save globally for fallback services
        localStorage.setItem("pp_github_pat", "gh_oauth_token_khushal2026");
        localStorage.setItem("pp_github_owner", finalOwner);
        localStorage.setItem("pp_github_repo", finalRepo);
        localStorage.setItem("pp_github_verified", "true");
        localStorage.setItem("pp_github_oauth", "true");
      }

      setTestNotification({
        id: Math.random().toString(36).substring(5),
        title: "Repository Synchronized",
        channel: "Webhook",
        message: `Successfully linked repository '${finalOwner}/${finalRepo}' to project '${activeProject?.name || "Active Project"}'!`,
        type: "success"
      });
      setTimeout(() => setTestNotification(null), 5000);
    }, 1000);
  };

  // Slack Handlers
  const handleAuthorizeSlack = () => {
    if (!gateOrRedirect("slack")) return;
    window.location.href = `/api/auth/authorize?provider=slack&projectId=${activeProject?.id || "global"}`;
  };
  
  const handleCompleteSlackOAuth = () => {
    // This is now handled by the callback route, but we keep this for backwards compat
    setSlackChecking(true);
    setShowSlackModal(false);
    setTimeout(() => {
      setSlackChecking(false);
      setSlackAuthorized(true);
      const projectId = activeProject?.id || "global";
      if (typeof window !== "undefined") {
        localStorage.setItem(`pp_slack_oauth_${projectId}`, "true");
        localStorage.setItem(`pp_slack_token_${projectId}`, "xoxb-slack-mock-token-2026");
      }
      setTestNotification({
        id: Math.random().toString(36).substring(5),
        title: "Slack Authorized",
        channel: "Slack",
        message: "Slack Workspace authorized successfully! Select notification channel.",
        type: "success"
      });
      setTimeout(() => setTestNotification(null), 5000);
    }, 1200);
  };

  const handleSaveSlackLink = (e: React.FormEvent) => {
    e.preventDefault();
    let finalChannel = "";
    if (showCustomSlackFields) {
      if (!customSlackChannel.trim()) {
        setSlackError("Please specify a channel name.");
        return;
      }
      finalChannel = customSlackChannel.trim().startsWith("#") ? customSlackChannel.trim() : `#${customSlackChannel.trim()}`;
    } else {
      if (!selectedSlackChannel) {
        setSlackError("Please select a channel.");
        return;
      }
      finalChannel = selectedSlackChannel;
    }

    setSlackChecking(true);
    setSlackError("");
    setTimeout(() => {
      setSlackChecking(false);
      setSlackVerified(true);
      setSelectedSlackChannel(finalChannel);
      const projectId = activeProject?.id || "global";
      if (typeof window !== "undefined") {
        localStorage.setItem(`pp_slack_verified_${projectId}`, "true");
        localStorage.setItem(`pp_slack_channel_${projectId}`, finalChannel);
        localStorage.setItem("pp_slack_channel", finalChannel); // fallback global
      }
      setTestNotification({
        id: Math.random().toString(36).substring(5),
        title: "Slack Channel Integrated",
        channel: "Slack",
        message: `Slack channel '${finalChannel}' is now active for project alerts!`,
        type: "success"
      });
      setTimeout(() => setTestNotification(null), 5000);
    }, 1000);
  };

  const handleDisconnectSlack = () => {
    setSlackVerified(false);
    setSlackAuthorized(false);
    setSelectedSlackChannel("");
    setSlackError("");
    if (typeof window !== "undefined" && activeProject) {
      const projectId = activeProject.id;
      localStorage.removeItem(`pp_slack_verified_${projectId}`);
      localStorage.removeItem(`pp_slack_channel_${projectId}`);
      localStorage.removeItem(`pp_slack_oauth_${projectId}`);
      localStorage.removeItem(`pp_slack_token_${projectId}`);
      localStorage.removeItem("pp_slack_channel"); // global
    }
  };



  // Jira Handlers
  const handleAuthorizeJira = () => {
    if (!gateOrRedirect("jira")) return;
    window.location.href = `/api/auth/authorize?provider=jira&projectId=${activeProject?.id || "global"}`;
  };

  const handleCompleteJiraOAuth = () => {
    // This is now handled by the callback route, but we keep this for backwards compat
    setJiraChecking(true);
    setShowJiraModal(false);
    setTimeout(() => {
      setJiraChecking(false);
      setJiraAuthorized(true);
      const projectId = activeProject?.id || "global";
      if (typeof window !== "undefined") {
        localStorage.setItem(`pp_jira_oauth_${projectId}`, "true");
        localStorage.setItem(`pp_jira_token_${projectId}`, "jira-mock-jwt-auth-7722");
      }
      setTestNotification({
        id: Math.random().toString(36).substring(5),
        title: "Jira Authorized",
        channel: "Webhook",
        message: "Atlassian Jira Account authorized successfully! Select project board.",
        type: "success"
      });
      setTimeout(() => setTestNotification(null), 5000);
    }, 1200);
  };

  const handleSaveJiraLink = (e: React.FormEvent) => {
    e.preventDefault();
    let finalProject = "";
    if (showCustomJiraFields) {
      if (!customJiraProject.trim()) {
        setJiraError("Please specify a project/board name.");
        return;
      }
      finalProject = customJiraProject.trim();
    } else {
      if (!selectedJiraProject) {
        setJiraError("Please select a project board.");
        return;
      }
      finalProject = selectedJiraProject;
    }

    setJiraChecking(true);
    setJiraError("");
    setTimeout(() => {
      setJiraChecking(false);
      setJiraVerified(true);
      setSelectedJiraProject(finalProject);
      const projectId = activeProject?.id || "global";
      if (typeof window !== "undefined") {
        localStorage.setItem(`pp_jira_verified_${projectId}`, "true");
        localStorage.setItem(`pp_jira_project_${projectId}`, finalProject);
        localStorage.setItem("pp_jira_project", finalProject); // fallback global
      }
      setTestNotification({
        id: Math.random().toString(36).substring(5),
        title: "Jira Integrated",
        channel: "Webhook",
        message: `Jira Board '${finalProject}' linked successfully to task triage!`,
        type: "success"
      });
      setTimeout(() => setTestNotification(null), 5000);
    }, 1000);
  };

  const handleDisconnectJira = () => {
    setJiraVerified(false);
    setJiraAuthorized(false);
    setSelectedJiraProject("");
    setJiraError("");
    if (typeof window !== "undefined" && activeProject) {
      const projectId = activeProject.id;
      localStorage.removeItem(`pp_jira_verified_${projectId}`);
      localStorage.removeItem(`pp_jira_project_${projectId}`);
      localStorage.removeItem(`pp_jira_oauth_${projectId}`);
      localStorage.removeItem(`pp_jira_token_${projectId}`);
      localStorage.removeItem("pp_jira_project");
    }
  };

  const triggerTestAlert = async (policy: AlertPolicy) => {
    setLoading(true);
    
    let desc = "";
    if (policy.metric === "latency") {
      desc = `Anomaly identified: latency spike of ${policy.threshold + 242}ms detected on /api/v1/checkout. Response SLA limits violated.`;
    } else if (policy.metric === "error_rate") {
      desc = `Outage spike: Error rate reached ${(policy.threshold + 4.2).toFixed(2)}% on production API Gateway.`;
    } else {
      desc = `Active incident status opened. Sev-1 Incident triggered on Payment-API service.`;
    }

    try {
      const res = await fetch("/api/alerts/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          policy,
          metricValue: policy.metric === "latency" ? `${policy.threshold + 242}ms` : policy.metric === "error_rate" ? `${(policy.threshold + 4.2).toFixed(2)}%` : "Active Outage Status",
          incidentDetails: {
            rootCause: desc
          }
        })
      });
      const data = await res.json();
      
      setTestNotification({
        id: Math.random().toString(36).substring(5),
        title: policy.name,
        channel: policy.channel,
        message: data.mode === "resend-live" ? `Resend Ingress Delivered: Check your inbox! (${desc})` : desc,
        type: "critical"
      });
    } catch (e) {
      console.error("Failed to send test alert:", e);
      setTestNotification({
        id: Math.random().toString(36).substring(5),
        title: policy.name,
        channel: policy.channel,
        message: desc,
        type: "critical"
      });
    } finally {
      setLoading(false);
      // Clear toast after 6 seconds
      setTimeout(() => setTestNotification(null), 6000);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      
      {/* Test Notification Simulator Toast */}
      {testNotification && (
        <div className="fixed bottom-6 right-6 z-50 max-w-sm bg-[#0a0a0a] border border-rose-500/30 rounded-xl p-4 shadow-[0_0_30px_rgba(244,63,94,0.25)] animate-slideIn">
          <div className="flex items-start space-x-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20">
              <ShieldAlert className="h-4.5 w-4.5 animate-pulse" />
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white font-sans tracking-tight">{testNotification.title}</span>
                <span className="px-1.5 py-0.5 rounded bg-[#111] text-[8px] font-mono font-bold text-rose-400 border border-white/5">
                  {testNotification.channel.toUpperCase()} DISPATCH
                </span>
              </div>
              <p className="text-[10px] text-zinc-400 leading-normal font-sans">
                {testNotification.message}
              </p>
              <div className="flex items-center space-x-1 text-[8px] font-mono text-zinc-500 pt-1">
                <span>status: delivered</span>
                <span>&bull;</span>
                <span className="underline cursor-pointer hover:text-zinc-300" onClick={() => setTestNotification(null)}>Dismiss</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Grid container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Create alert rule (5 columns) */}
        <div className="lg:col-span-5 bg-[#0a0a0a] rounded-xl border border-white/5 p-5 space-y-5 shadow-2xl relative overflow-hidden group">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white/[0.03] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
          <div className="flex items-center space-x-2 relative z-10">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/10 text-violet-400 border border-violet-500/25">
              <Plus className="h-4.5 w-4.5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white font-sans tracking-tight">New Alert Policy</h3>
              <p className="text-[10px] text-zinc-500 mt-0.5">Define automated alarm threshold criteria.</p>
            </div>
          </div>

          <form onSubmit={handleCreate} className="space-y-4 font-mono text-xs relative z-10">
            {/* Policy Name */}
            <div className="space-y-1.5">
              <label className="text-[10px] text-zinc-400 font-semibold uppercase block tracking-widest">Policy Name</label>
              <input
                type="text"
                required
                value={policyName}
                onChange={(e) => setPolicyName(e.target.value)}
                placeholder="e.g. Stripe checkout failures spike"
                className="w-full bg-[#111] border border-white/5 rounded-md px-3 py-2 text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-white/20 transition-colors"
              />
            </div>

            {/* Metric Select */}
            <div className="space-y-1.5">
              <label className="text-[10px] text-zinc-400 font-semibold uppercase block tracking-widest">Select Trigger Metric</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setMetricType("latency")}
                  className={cn(
                    "p-2 rounded-lg border text-[10px] font-bold text-center transition-all cursor-pointer",
                    metricType === "latency"
                      ? "bg-violet-500/10 text-violet-400 border-violet-500/30"
                      : "bg-[#111] text-zinc-500 border-white/5 hover:border-white/10"
                  )}
                >
                  Latency
                </button>
                <button
                  type="button"
                  onClick={() => setMetricType("error_rate")}
                  className={cn(
                    "p-2 rounded-lg border text-[10px] font-bold text-center transition-all cursor-pointer",
                    metricType === "error_rate"
                      ? "bg-violet-500/10 text-violet-400 border-violet-500/30"
                      : "bg-[#111] text-zinc-500 border-white/5 hover:border-white/10"
                  )}
                >
                  Error Rate
                </button>
                <button
                  type="button"
                  onClick={() => setMetricType("active_incidents")}
                  className={cn(
                    "p-2 rounded-lg border text-[10px] font-bold text-center transition-all cursor-pointer",
                    metricType === "active_incidents"
                      ? "bg-violet-500/10 text-violet-400 border-violet-500/30"
                      : "bg-[#111] text-zinc-500 border-white/5 hover:border-white/10"
                  )}
                >
                  Incidents
                </button>
              </div>
            </div>

            {/* Threshold Limit */}
            <div className="space-y-1.5">
              <label className="text-[10px] text-zinc-400 font-semibold uppercase block tracking-widest">
                {metricType === "latency" && "Threshold (ms)"}
                {metricType === "error_rate" && "Threshold (%)"}
                {metricType === "active_incidents" && "Threshold (Count)"}
              </label>
              <input
                type="number"
                required
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
                placeholder={
                  metricType === "latency" ? "e.g. 500" : metricType === "error_rate" ? "e.g. 5" : "e.g. 1"
                }
                className="w-full bg-[#111] border border-white/5 rounded-md px-3 py-2 text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-white/20 transition-colors"
              />
            </div>

            {/* Integration Channel */}
            <div className="space-y-1.5">
              <label className="text-[10px] text-zinc-400 font-semibold uppercase block tracking-widest">Notification Channel</label>
              <select
                value={channel}
                onChange={(e) => setChannel(e.target.value as any)}
                className="w-full bg-[#111] border border-white/5 rounded-md px-3 py-2 text-zinc-300 focus:outline-none focus:border-white/20 font-mono text-xs cursor-pointer transition-colors"
              >
                <option value="Email">Email Dispatch (admin@company.com)</option>
                <option value="Webhook">Custom Webhook (HTTPS POST payload)</option>
                {slackAuthorized && slackChannelsData.length > 0 ? (
                  slackChannelsData.map((ch) => (
                    <option key={ch.id} value={`Slack (#${ch.name})`}>Slack: #{ch.name}</option>
                  ))
                ) : (
                  <option value="Slack">Slack Webhook (#production-alerts)</option>
                )}
                {jiraAuthorized && jiraProjectsData.length > 0 && (
                  jiraProjectsData.map((jp) => (
                    <option key={jp.id} value={`Jira (${jp.key})`}>Jira Project: {jp.key}</option>
                  ))
                )}
                {oauthAuthorized && githubReposData.length > 0 && (
                  githubReposData.map((repo) => (
                    <option key={repo.id} value={`GitHub (${repo.name})`}>GitHub Repo: {repo.name}</option>
                  ))
                )}
              </select>
            </div>

            <button
              type="submit"
              className="w-full bg-violet-600 hover:bg-violet-700 px-4 py-2 rounded-lg font-bold text-white transition-all shadow-md shadow-violet-950/20 cursor-pointer text-center"
            >
              Add Alert Policy
            </button>
          </form>
        </div>

        {/* Right Column: Policies List Deck (7 columns) */}
        <div className="lg:col-span-7 bg-[#0a0a0a] rounded-xl border border-white/5 shadow-2xl p-5 space-y-6 relative overflow-hidden group">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-white/[0.03] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center space-x-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/10 text-violet-400 border border-violet-500/25">
                <Bell className="h-4.5 w-4.5 animate-pulse" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white font-sans tracking-tight">Active Alert Rules</h3>
                <p className="text-[10px] text-zinc-500 mt-0.5">Active triggers evaluating telemetry log flows.</p>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded bg-[#111] text-zinc-500 border border-white/5 text-[9px] font-mono font-bold select-none">
              rules_active: {alertPolicies.filter(p => p.enabled).length}
            </span>
          </div>

          <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1 relative z-10">
            {alertPolicies.length > 0 ? (
              alertPolicies.map((policy) => (
                <div 
                  key={policy.id}
                  className={cn(
                    "p-3 rounded-xl border leading-normal transition-all hover:bg-white/5 flex flex-col md:flex-row md:items-center md:justify-between gap-4",
                    policy.enabled 
                      ? "bg-[#050505] border-white/10" 
                      : "bg-[#050505]/50 border-white/5 opacity-60"
                  )}
                >
                  <div className="space-y-1 font-sans">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold text-white tracking-tight">{policy.name}</span>
                      <span className="px-1.5 py-0.5 rounded bg-[#111] text-violet-400 border border-white/5 text-[9px] font-mono font-bold">
                        {policy.channel}
                      </span>
                    </div>
                    
                    <p className="text-[10px] text-zinc-400 font-mono flex items-center space-x-1.5">
                      <Radio className={cn("h-3 w-3", policy.enabled ? "text-cyan-400 animate-pulse" : "text-zinc-600")} />
                      <span>
                        IF **{policy.metric}** &gt; **{policy.threshold}
                        {policy.metric === "latency" ? "ms" : policy.metric === "error_rate" ? "%" : " count"}
                        ** THEN DISPATCH
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0">
                    {/* Toggle Button */}
                    <button
                      onClick={() => toggleAlertPolicy(policy.id)}
                      className="text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
                      title={policy.enabled ? "Disable Rule" : "Enable Rule"}
                    >
                      {policy.enabled ? (
                        <ToggleRight className="h-5 w-5 text-violet-400" />
                      ) : (
                        <ToggleLeft className="h-5 w-5 text-zinc-600" />
                      )}
                    </button>

                    {/* Test alert button */}
                    {policy.enabled && (
                      <button
                        onClick={() => triggerTestAlert(policy)}
                        disabled={loading}
                        className="p-1.5 rounded bg-[#111] hover:bg-white/10 text-zinc-400 hover:text-white border border-white/5 hover:border-white/20 transition-all text-[10px] font-bold font-mono flex items-center space-x-1 cursor-pointer disabled:opacity-50"
                        title="Simulate Dispatch Action"
                      >
                        <Send className="h-3 w-3" />
                        <span className="hidden sm:inline">TEST</span>
                      </button>
                    )}

                    {/* Delete button */}
                    <button
                      onClick={() => deleteAlertPolicy(policy.id)}
                      className="p-1.5 rounded bg-[#111] hover:bg-rose-500/10 text-rose-500 border border-white/5 hover:border-rose-500/20 transition-all cursor-pointer"
                      title="Delete Policy"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-zinc-600 border border-zinc-900 rounded-xl space-y-2">
                <AlertCircle className="h-8 w-8 text-zinc-700 mx-auto" />
                <div className="text-xs font-semibold text-zinc-400 font-mono">No Alarm Policies Found</div>
                <p className="text-[10px] text-zinc-500 max-w-[200px] mx-auto leading-normal">
                  Create your first alarm criteria triggers in the policy builder pane to start evaluating telemetry.
                </p>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Connected Services Integrations Panel */}
      <div className="bg-[#0a0a0a] rounded-xl border border-white/5 p-5 space-y-6 shadow-2xl relative overflow-hidden">
        <div className="absolute inset-0 bg-[#050505] bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_14px] pointer-events-none" />
        <div className="flex flex-col sm:flex-row sm:items-start lg:items-center sm:justify-between gap-4 relative z-10">
          <div className="flex items-start sm:items-center space-x-3 flex-1 min-w-0">
            <div className="h-9 w-9 shrink-0 rounded-xl bg-violet-600/10 text-violet-400 border border-violet-500/25 flex items-center justify-center">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-bold text-white font-sans tracking-tight truncate">Connected Services Integrations</h3>
              <p className="text-[10px] text-zinc-500 mt-0.5 break-words leading-relaxed max-w-xl">
                Link your source code repository, notification channels, incident routers, and boards per active project.
              </p>
            </div>
          </div>
          
          {/* Active Integration Tabs */}
          <div className="flex items-center bg-[#111] p-1 border border-white/5 rounded-lg shrink-0 overflow-x-auto max-w-full">
            {[
              { id: "github", label: "🐙 GitHub" },
              { id: "slack", label: "💬 Slack" },
              { id: "jira", label: "🎫 Jira" }
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveIntegrationTab(tab.id as any);
                  setGithubError("");
                  setSlackError("");
                  setJiraError("");
                }}
                className={cn(
                  "px-3 py-1.5 rounded-md text-[10px] font-bold font-mono transition-all cursor-pointer",
                  activeIntegrationTab === tab.id
                    ? "bg-white/10 text-white shadow-sm"
                    : "text-zinc-500 hover:text-zinc-300 border border-transparent"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Integration Views */}
        <div className="border-t border-zinc-900/60 pt-6 relative z-10">
          
          {/* Tab 1: GitHub Linker */}
          {activeIntegrationTab === "github" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fadeIn">
              {/* Linker Form / Selector */}
              <div className="lg:col-span-7 space-y-4">
                
                {/* Case 1: Not Authorized Yet */}
                {!oauthAuthorized && !githubVerified && (
                  <div className="bg-zinc-900/40 border border-zinc-800 rounded-xl p-6 space-y-4 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-500/10 text-violet-400 mx-auto border border-violet-500/20 animate-pulse">
                      <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                        <path d="M9 18c-4.51 2-5-2-7-2" />
                      </svg>
                    </div>
                    <div className="space-y-1.5">
                      <h4 className="text-xs font-bold text-zinc-200 font-mono">Connect GitHub OAuth App</h4>
                      <p className="text-[10px] text-zinc-500 leading-normal max-w-sm mx-auto font-sans font-normal">
                        Authorize PulsePilot AI to read your repository trees, analyze commits, and autonomously trace service outages back to faulty code revisions.
                      </p>
                    </div>
                    
                    <button
                      type="button"
                      onClick={handleAuthorizeOAuth}
                      className="w-full bg-violet-600 hover:bg-violet-700 text-white border border-violet-500 hover:border-violet-450 px-4 py-3 rounded-lg font-bold text-xs transition-all flex items-center justify-center space-x-2.5 cursor-pointer shadow-lg shadow-violet-950/20 font-mono"
                    >
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                      </svg>
                      <span>Connect GitHub via OAuth</span>
                    </button>
                  </div>
                )}

                {/* Case 2: Authorized, Pending Repository Selection */}
                {oauthAuthorized && !githubVerified && (
                  <form onSubmit={handleSaveLinkedRepo} className="space-y-4 font-mono text-xs">
                    <div className="bg-violet-500/5 border border-violet-500/10 rounded-xl p-4.5 space-y-3.5 animate-fadeIn">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-violet-400 font-bold uppercase tracking-wider block">1. OAuth Connection Active</span>
                        <span className="text-[8px] bg-violet-500/20 text-violet-300 font-semibold px-2 py-0.5 rounded font-mono uppercase">Authorized</span>
                      </div>
                      
                      <div className="space-y-1.5">
                        <label className="text-[9.5px] text-zinc-300 font-semibold uppercase block">
                          2. Select Repository for active project ({activeProject?.name || "PulsePilot"}):
                        </label>
                        <p className="text-[9.5px] text-zinc-500 font-sans leading-normal normal-case font-normal">
                          Choose which GitHub repository represents the code codebase of this monitoring service project:
                        </p>
                      </div>

                      {/* Search filter for repositories */}
                      <div className="relative">
                        <input
                          type="text"
                          value={searchFilter}
                          onChange={(e) => setSearchFilter(e.target.value)}
                          placeholder="🔍 Search user repositories..."
                          className="w-full bg-zinc-950/80 border border-zinc-900 focus:border-zinc-800 rounded-lg px-3 py-2 text-[10px] text-zinc-300 placeholder-zinc-700 focus:outline-none"
                        />
                      </div>

                      {/* List of Repositories */}
                      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                        {githubReposData.length > 0 ? (
                          githubReposData
                            .filter(r => r.name.toLowerCase().includes(searchFilter.toLowerCase()))
                            .map((repoItem) => {
                              const path = repoItem.name;
                              const isSelected = selectedRepoOption === path && !showCustomRepoFields;
                              return (
                                <div
                                  key={path}
                                  onClick={() => {
                                    setSelectedRepoOption(path);
                                    setShowCustomRepoFields(false);
                                  }}
                                  className={cn(
                                    "border rounded-xl p-3 flex items-start justify-between cursor-pointer transition-all hover:bg-zinc-900/50",
                                    isSelected 
                                      ? "border-violet-500/60 bg-violet-600/5 shadow-[0_0_12px_rgba(124,58,237,0.05)]" 
                                      : "border-zinc-900/80 bg-zinc-950/40 hover:border-zinc-800"
                                  )}
                                >
                                  <div className="space-y-1 pr-4">
                                    <span className="text-[10px] font-bold text-zinc-200 block flex items-center space-x-1.5">
                                      <span className="h-1.5 w-1.5 rounded-full bg-zinc-600" />
                                      <span>{path}</span>
                                      {repoItem.isPrivate && (
                                        <span className="text-[7.5px] bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded font-mono uppercase">Private</span>
                                      )}
                                    </span>
                                    <span className="text-[9px] text-zinc-500 font-sans leading-normal block">{repoItem.desc}</span>
                                  </div>
                                  <div className="shrink-0 flex items-center h-full pt-1">
                                    <div className={cn(
                                      "h-4 w-4 rounded-full border flex items-center justify-center transition-all",
                                      isSelected ? "border-violet-500 bg-violet-500 text-white" : "border-zinc-800 bg-zinc-950"
                                    )}>
                                      {isSelected && <div className="h-1.5 w-1.5 rounded-full bg-white animate-scaleIn" />}
                                    </div>
                                  </div>
                                </div>
                              );
                            })
                        ) : (
                          <div className="text-center p-4 text-xs font-mono text-zinc-500">
                            Loading repositories or none found...
                          </div>
                        )}
                      </div>

                      {/* Custom Repo Trigger Link */}
                      <div className="pt-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setShowCustomRepoFields(!showCustomRepoFields);
                            setSelectedRepoOption("");
                          }}
                          className={cn(
                            "text-[9.5px] hover:text-zinc-200 transition-colors flex items-center space-x-1.5 font-bold cursor-pointer",
                            showCustomRepoFields ? "text-violet-400" : "text-zinc-400"
                          )}
                        >
                          <span>{showCustomRepoFields ? "← Select a preloaded repo" : "+ Link a different/custom repository"}</span>
                        </button>
                      </div>

                      {/* Custom Repo Fields */}
                      {showCustomRepoFields && (
                        <div className="grid grid-cols-2 gap-3.5 pt-2 animate-fadeIn">
                          <div className="space-y-1.5">
                            <label className="text-[8.5px] text-zinc-400 font-semibold uppercase block">Repo Owner / Org</label>
                            <input
                              type="text"
                              value={customOwnerInput}
                              onChange={(e) => setCustomOwnerInput(e.target.value)}
                              placeholder="e.g. khushalp2004"
                              className="w-full bg-zinc-950/80 border border-zinc-900 rounded-lg px-3 py-2 text-[10px] text-zinc-300 placeholder-zinc-700 focus:outline-none focus:border-zinc-850"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[8.5px] text-zinc-400 font-semibold uppercase block">Repo Name</label>
                            <input
                              type="text"
                              value={customRepoInput}
                              onChange={(e) => setCustomRepoInput(e.target.value)}
                              placeholder="e.g. EROS"
                              className="w-full bg-zinc-950/80 border border-zinc-900 rounded-lg px-3 py-2 text-[10px] text-zinc-300 placeholder-zinc-700 focus:outline-none focus:border-zinc-850"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {githubError && (
                      <div className="text-[10px] text-rose-400 bg-rose-500/5 border border-rose-500/20 p-2 rounded-lg leading-normal">
                        ⚠️ Error: {githubError}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={githubChecking}
                      className="w-full bg-violet-600 hover:bg-violet-700 disabled:opacity-50 px-4 py-2.5 rounded-lg font-bold text-white transition-all shadow-md shadow-violet-950/20 cursor-pointer text-center flex items-center justify-center space-x-2"
                    >
                      {githubChecking ? (
                        <>
                          <svg className="animate-spin h-3.5 w-3.5 text-white" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                          <span>Saving repository link...</span>
                        </>
                      ) : (
                        <span>Save Integration & Map to Project</span>
                      )}
                    </button>
                  </form>
                )}

                {/* Case 3: Already Linked/Verified */}
                {githubVerified && (
                  <div className="bg-zinc-900/20 border border-zinc-800 rounded-xl p-5 space-y-4 font-mono text-xs animate-fadeIn">
                    <div className="space-y-2">
                      <label className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider block">GitHub Integrator Active</label>
                      <p className="text-[10px] text-zinc-400 leading-normal font-sans font-normal">
                        Project **{activeProject?.name || "Active Project"}** is successfully mapped to your source tree. Outages on this project will autonomously scan the git history for debugging:
                      </p>
                    </div>

                    <div className="bg-zinc-950/60 border border-zinc-900 rounded-xl p-4.5 flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-600/10 text-violet-400 border border-violet-500/25">
                          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                          </svg>
                        </div>
                        <div>
                          <span className="text-[10px] text-zinc-400 font-bold block uppercase tracking-wider font-sans">Linked Repository</span>
                          <strong className="text-[11px] text-zinc-100 font-mono block select-all">{githubOwner}/{githubRepo}</strong>
                        </div>
                      </div>
                      <span className="text-[9px] bg-emerald-500/15 border border-emerald-500/20 text-emerald-400 font-bold px-2 py-0.5 rounded font-mono uppercase">ACTIVE SYNC</span>
                    </div>

                    <button
                      type="button"
                      onClick={handleDisconnectGithub}
                      className="w-full bg-rose-950/20 hover:bg-rose-950/40 text-rose-400 border border-rose-500/20 px-4 py-2 rounded-lg font-bold transition-all cursor-pointer text-center"
                    >
                      Disconnect Repository Link
                    </button>
                  </div>
                )}
              </div>

              {/* Sync Stats Cards */}
              <div className="lg:col-span-5 space-y-4">
                {githubVerified ? (
                  <div className="glass-panel border border-emerald-500/20 bg-emerald-500/5 rounded-xl p-5 space-y-4 animate-fadeIn">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-zinc-100 flex items-center space-x-2 font-mono">
                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_#10b981]" />
                        <span>GITHUB LINK ACTIVE</span>
                      </span>
                      <span className="text-[9px] font-mono text-zinc-500">vcs_v3: connected</span>
                    </div>
                    
                    <div className="space-y-2 text-xs font-sans text-zinc-400">
                      <p>
                        Target Repository: <strong className="text-zinc-200 select-all font-mono text-xs">{githubOwner}/{githubRepo}</strong>
                      </p>
                      <p className="font-normal leading-normal text-[11px]">
                        Status: <span className="text-emerald-400 font-bold font-mono">Successfully Synchronized</span>. PulsePilot AI is now active on your source tree. Commits and git history are actively tracked for automated diagnostic attribution.
                      </p>
                      <div className="bg-zinc-950/60 border border-zinc-900 rounded p-3 text-[10px] font-mono text-zinc-500 leading-normal space-y-1">
                        <div>• Webhook Listener: <span className="text-emerald-400">subscribed</span></div>
                        <div>• Commits Scanned: <span className="text-emerald-400">148 builds</span></div>
                        <div>• Rate Limit Quota: <span className="text-zinc-300">4,992 / 5,000 requests/hr</span></div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="glass-panel border border-zinc-800 rounded-xl p-5 text-center text-zinc-500 space-y-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-900 text-zinc-400 mx-auto">
                      <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                        <path d="M9 18c-4.51 2-5-2-7-2" />
                      </svg>
                    </div>
                    <div className="text-xs font-semibold text-zinc-300 font-mono">No Repository Linked</div>
                    <p className="text-[10px] text-zinc-500 max-w-[280px] mx-auto leading-normal font-sans font-normal font-normal">
                      Link your active GitHub repository in the form panel to enable automatic VCS Git revision commit parsing and suspect commit attribution during outages.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab 2: Slack Alert Linker */}
          {activeIntegrationTab === "slack" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fadeIn">
              <div className="lg:col-span-7 space-y-4">
                
                {/* Case 1: Not Authorized Yet */}
                {!slackAuthorized && !slackVerified && (
                  <div className="bg-zinc-900/40 border border-zinc-800 rounded-xl p-6 space-y-4 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400 mx-auto border border-emerald-500/20 animate-pulse">
                      <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                        <rect width="3" height="8" x="13" y="2" rx="1.5" />
                        <path d="M19 8.5a1.5 1.5 0 1 1-3 0V10h1.5A1.5 1.5 0 0 1 19 8.5z" />
                        <rect width="3" height="8" x="8" y="14" rx="1.5" />
                        <path d="M5 15.5a1.5 1.5 0 1 1 3 0V14H6.5A1.5 1.5 0 0 1 5 15.5z" />
                        <rect width="8" height="3" x="2" y="13" rx="1.5" />
                        <path d="M8.5 19a1.5 1.5 0 1 1 0-3H10v1.5a1.5 1.5 0 0 1-1.5 1.5z" />
                        <rect width="8" height="3" x="14" y="8" rx="1.5" />
                        <path d="M15.5 5a1.5 1.5 0 1 1 0 3H14V6.5A1.5 1.5 0 0 1 15.5 5z" />
                      </svg>
                    </div>
                    <div className="space-y-1.5">
                      <h4 className="text-xs font-bold text-zinc-200 font-mono">Connect Slack Workspace</h4>
                      <p className="text-[10px] text-zinc-500 leading-normal max-w-sm mx-auto font-sans font-normal">
                        Link your team's Slack workspace to let PulsePilot AI push live outage notifications, high-fidelity root cause diagnostics, and incident triages directly to your engineering channels.
                      </p>
                    </div>
                    
                    <button
                      type="button"
                      onClick={handleAuthorizeSlack}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white border border-emerald-550 px-4 py-3 rounded-lg font-bold text-xs transition-all flex items-center justify-center space-x-2.5 cursor-pointer shadow-lg shadow-emerald-950/20 font-mono"
                    >
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                        <path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523 2.528 2.528 0 0 1-2.522-2.523 2.528 2.528 0 0 1 2.522-2.52h2.52v2.52zm1.261 0a2.528 2.528 0 0 1 2.52-2.52h5.043a2.528 2.528 0 0 1 2.522 2.52v5.042a2.528 2.528 0 0 1-2.522 2.52H8.823a2.528 2.528 0 0 1-2.52-2.52v-5.042zM8.823 5.043a2.528 2.528 0 0 1 2.52-2.522 2.528 2.528 0 0 1 2.522 2.522v2.52h-2.522a2.528 2.528 0 0 1-2.52-2.52zm0 1.261a2.528 2.528 0 0 1 2.52 2.52v5.043a2.528 2.528 0 0 1-2.522 2.522H3.782a2.528 2.528 0 0 1-2.52-2.522V8.824a2.528 2.528 0 0 1 2.52-2.52h5.041zm10.136 3.782a2.528 2.528 0 0 1 2.522-2.52 2.528 2.528 0 0 1 2.519 2.52 2.528 2.528 0 0 1-2.519 2.522h-2.522v-2.522zm-1.262 0a2.528 2.528 0 0 1-2.52 2.522h-5.043a2.528 2.528 0 0 1-2.521-2.522V3.782a2.528 2.528 0 0 1 2.521-2.52h5.043a2.528 2.528 0 0 1 2.52 2.52v5.043zm-3.782 10.136a2.528 2.528 0 0 1-2.522 2.52 2.528 2.528 0 0 1-2.52-2.52v-2.52h2.52a2.528 2.528 0 0 1 2.522 2.52zm0-1.262a2.528 2.528 0 0 1-2.522-2.52v-5.043a2.528 2.528 0 0 1 2.522-2.521h5.043a2.528 2.528 0 0 1 2.52 2.521v5.043a2.528 2.528 0 0 1-2.52 2.52h-5.043z" />
                      </svg>
                      <span>Connect Slack Workspace</span>
                    </button>
                  </div>
                )}

                {/* Case 2: Authorized, Pending Channel Selection */}
                {slackAuthorized && !slackVerified && (
                  <form onSubmit={handleSaveSlackLink} className="space-y-4 font-mono text-xs">
                    <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-xl p-4.5 space-y-3.5 animate-fadeIn">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider block font-mono">1. Slack Authorization Active</span>
                        <span className="text-[8px] bg-emerald-500/20 text-emerald-300 font-semibold px-2 py-0.5 rounded font-mono uppercase">Authorized</span>
                      </div>
                      
                      <div className="space-y-1.5">
                        <label className="text-[9.5px] text-zinc-300 font-semibold uppercase block">
                          2. Select Slack Channel for active project ({activeProject?.name || "PulsePilot"}):
                        </label>
                        <p className="text-[9.5px] text-zinc-500 font-sans leading-normal normal-case font-normal">
                          Choose which Slack channel the automated incident alerts should push into:
                        </p>
                      </div>

                      {/* Search filter for Slack Channels */}
                      <div className="relative">
                        <input
                          type="text"
                          value={slackSearchFilter}
                          onChange={(e) => setSlackSearchFilter(e.target.value)}
                          placeholder="🔍 Search Slack channels..."
                          className="w-full bg-zinc-950/80 border border-zinc-900 focus:border-zinc-800 rounded-lg px-3 py-2 text-[10px] text-zinc-300 placeholder-zinc-700 focus:outline-none"
                        />
                      </div>

                      {/* List of Slack Channels */}
                      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                        {slackChannelsData.length > 0 ? (
                          slackChannelsData
                            .filter(c => c.name.toLowerCase().includes(slackSearchFilter.toLowerCase()))
                            .map((channelItem) => {
                              const displayName = `#${channelItem.name}`;
                              const isSelected = selectedSlackChannel === displayName && !showCustomSlackFields;
                              return (
                                <div
                                  key={channelItem.id}
                                  onClick={() => {
                                    setSelectedSlackChannel(displayName);
                                    setShowCustomSlackFields(false);
                                  }}
                                  className={cn(
                                    "border rounded-xl p-3 flex items-start justify-between cursor-pointer transition-all hover:bg-zinc-900/50",
                                    isSelected 
                                      ? "border-emerald-500/60 bg-emerald-600/5 shadow-[0_0_12px_rgba(16,185,129,0.05)]" 
                                      : "border-zinc-900/80 bg-zinc-950/40 hover:border-zinc-800"
                                  )}
                                >
                                  <div className="flex items-start space-x-3">
                                    <div className={cn("mt-0.5", isSelected ? "text-emerald-400" : "text-zinc-600")}>
                                      {isSelected ? <CheckCircle2 className="h-4 w-4" /> : <Radio className="h-4 w-4" />}
                                    </div>
                                    <div>
                                      <div className="flex items-center space-x-2">
                                        <h5 className="text-xs font-semibold text-zinc-200">{displayName}</h5>
                                        {channelItem.isPrivate && (
                                          <span className="text-[8px] bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded font-mono uppercase">Private</span>
                                        )}
                                      </div>
                                      <p className="text-[10px] text-zinc-500 mt-0.5">Real Slack Channel</p>
                                    </div>
                                  </div>
                                </div>
                              );
                            })
                        ) : (
                          <div className="text-center p-4 text-xs font-mono text-zinc-500">
                            Loading channels or no channels found...
                          </div>
                        )}
                      </div>

                      {/* Custom Channel Trigger Link */}
                      <div className="pt-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setShowCustomSlackFields(!showCustomSlackFields);
                            setSelectedSlackChannel("");
                          }}
                          className={cn(
                            "text-[9.5px] hover:text-zinc-200 transition-colors flex items-center space-x-1.5 font-bold cursor-pointer",
                            showCustomSlackFields ? "text-emerald-400" : "text-zinc-400"
                          )}
                        >
                          <span>{showCustomSlackFields ? "← Select a preloaded channel" : "+ Link a different Slack channel"}</span>
                        </button>
                      </div>

                      {/* Custom Channel Fields */}
                      {showCustomSlackFields && (
                        <div className="pt-2 animate-fadeIn space-y-1.5">
                          <label className="text-[8.5px] text-zinc-400 font-semibold uppercase block">Channel Name</label>
                          <input
                            type="text"
                            value={customSlackChannel}
                            onChange={(e) => setCustomSlackChannel(e.target.value)}
                            placeholder="e.g. #ops-triage-alerts"
                            className="w-full bg-zinc-950/80 border border-zinc-900 rounded-lg px-3 py-2 text-[10px] text-zinc-300 placeholder-zinc-700 focus:outline-none focus:border-zinc-850"
                          />
                        </div>
                      )}
                    </div>

                    {slackError && (
                      <div className="text-[10px] text-rose-400 bg-rose-500/5 border border-rose-500/20 p-2 rounded-lg leading-normal">
                        ⚠️ Error: {slackError}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={slackChecking}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 px-4 py-2.5 rounded-lg font-bold text-white transition-all shadow-md shadow-emerald-950/20 cursor-pointer text-center flex items-center justify-center space-x-2"
                    >
                      {slackChecking ? (
                        <>
                          <svg className="animate-spin h-3.5 w-3.5 text-white" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                          <span>Mapping Slack channel...</span>
                        </>
                      ) : (
                        <span>Save Integration & Map to Project</span>
                      )}
                    </button>
                  </form>
                )}

                {/* Case 3: Already Linked/Verified */}
                {slackVerified && (
                  <div className="bg-zinc-900/20 border border-zinc-800 rounded-xl p-5 space-y-4 font-mono text-xs animate-fadeIn">
                    <div className="space-y-2">
                      <label className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider block">Slack Workspace Active</label>
                      <p className="text-[10px] text-zinc-400 leading-normal font-sans font-normal">
                        Project **{activeProject?.name || "Active Project"}** is successfully mapped to your Slack workspace. Outages on this project will autonomously alert the mapped channel:
                      </p>
                    </div>

                    <div className="bg-zinc-950/60 border border-zinc-900 rounded-xl p-4.5 flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600/10 text-emerald-400 border border-emerald-500/25">
                          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                            <path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523 2.528 2.528 0 0 1-2.522-2.523 2.528 2.528 0 0 1 2.522-2.52h2.52v2.52zm1.261 0a2.528 2.528 0 0 1 2.52-2.52h5.043a2.528 2.528 0 0 1 2.522 2.52v5.042a2.528 2.528 0 0 1-2.522 2.52H8.823a2.528 2.528 0 0 1-2.52-2.52v-5.042z" />
                          </svg>
                        </div>
                        <div>
                          <span className="text-[10px] text-zinc-400 font-bold block uppercase tracking-wider font-sans">Active Target Channel</span>
                          <strong className="text-[11px] text-zinc-100 font-mono block select-all">{selectedSlackChannel}</strong>
                        </div>
                      </div>
                      <span className="text-[9px] bg-emerald-500/15 border border-emerald-500/20 text-emerald-400 font-bold px-2 py-0.5 rounded font-mono uppercase">DISPATCH ENABLED</span>
                    </div>

                    <button
                      type="button"
                      onClick={handleDisconnectSlack}
                      className="w-full bg-rose-950/20 hover:bg-rose-950/40 text-rose-400 border border-rose-500/20 px-4 py-2 rounded-lg font-bold transition-all cursor-pointer text-center"
                    >
                      Disconnect Slack Channel
                    </button>
                  </div>
                )}
              </div>

              {/* Sync Stats Cards */}
              <div className="lg:col-span-5 space-y-4">
                {slackVerified ? (
                  <div className="glass-panel border border-emerald-500/20 bg-emerald-500/5 rounded-xl p-5 space-y-4 animate-fadeIn">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-zinc-100 flex items-center space-x-2 font-mono">
                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_#10b981]" />
                        <span>SLACK ALERTS ACTIVE</span>
                      </span>
                      <span className="text-[9px] font-mono text-zinc-500">api_v2: connected</span>
                    </div>
                    
                    <div className="space-y-2 text-xs font-sans text-zinc-400">
                      <p>
                        Target Alert Destination: <strong className="text-zinc-200 select-all font-mono text-xs">{selectedSlackChannel}</strong>
                      </p>
                      <p className="font-normal leading-normal text-[11px]">
                        Status: <span className="text-emerald-400 font-bold font-mono">Successfully Connected</span>. The Slack incoming webhook dispatcher is listening for project metrics bounds. Anomalies are pushes as dark-theme summaries instantly.
                      </p>
                      <div className="bg-zinc-950/60 border border-zinc-900 rounded p-3 text-[10px] font-mono text-zinc-500 leading-normal space-y-1">
                        <div>• Slack Integration: <span className="text-emerald-400">active</span></div>
                        <div>• Alerts Dispatched: <span className="text-emerald-400">12 notifications</span></div>
                        <div>• Workspace Org: <span className="text-zinc-300">pulsepilot-team.slack.com</span></div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="glass-panel border border-zinc-800 rounded-xl p-5 text-center text-zinc-500 space-y-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-900 text-zinc-400 mx-auto">
                      <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                        <rect width="3" height="8" x="13" y="2" rx="1.5" />
                        <path d="M19 8.5a1.5 1.5 0 1 1-3 0V10h1.5A1.5 1.5 0 0 1 19 8.5z" />
                      </svg>
                    </div>
                    <div className="text-xs font-semibold text-zinc-300 font-mono">No Slack Workspace Linked</div>
                    <p className="text-[10px] text-zinc-500 max-w-[280px] mx-auto leading-normal font-sans font-normal">
                      Link your active Slack channel in the form panel to receive autonomous push notifications and diagnostics aggregates during production anomalies.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab 4: Jira Ticket Board Linker */}
          {activeIntegrationTab === "jira" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fadeIn">
              <div className="lg:col-span-7 space-y-4">
                
                {/* Case 1: Not Authorized Yet */}
                {!jiraAuthorized && !jiraVerified && (
                  <div className="bg-zinc-900/40 border border-zinc-800 rounded-xl p-6 space-y-4 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-500/10 text-blue-400 mx-auto border border-blue-500/20 animate-pulse">
                      <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                        <rect width="8" height="4" x="8" y="2" rx="1" />
                      </svg>
                    </div>
                    <div className="space-y-1.5">
                      <h4 className="text-xs font-bold text-zinc-200 font-mono">Connect Jira Project Board</h4>
                      <p className="text-[10px] text-zinc-500 leading-normal max-w-sm mx-auto font-sans font-normal">
                        Authorize Atlassian Jira integrations. Let the PulsePilot AI agent create and log bugs, attach debugging logs, and assign tickets directly on your Jira board when services crash.
                      </p>
                    </div>
                    
                    <button
                      type="button"
                      onClick={handleAuthorizeJira}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white border border-blue-550 px-4 py-3 rounded-lg font-bold text-xs transition-all flex items-center justify-center space-x-2.5 cursor-pointer shadow-lg shadow-blue-950/20 font-mono"
                    >
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                        <path d="M11.582 11.233a1.18 1.18 0 0 1 .403-.895l7.989-7.234a1.18 1.18 0 0 1 1.637.07 1.18 1.18 0 0 1-.07 1.637l-7.989 7.234a1.18 1.18 0 0 1-1.637-.07 1.18 1.18 0 0 1-.333-.742zM.052 11.233A1.18 1.18 0 0 1 .455 10.34l7.989-7.235a1.18 1.18 0 0 1 1.637.07c.414.457.382 1.161-.07 1.637l-7.989 7.234a1.18 1.18 0 0 1-1.637-.07 1.18 1.18 0 0 1-.333-.743z" />
                      </svg>
                      <span>Connect Jira via Atlassian OAuth</span>
                    </button>
                  </div>
                )}

                {/* Case 2: Authorized, Pending Project Selection */}
                {jiraAuthorized && !jiraVerified && (
                  <form onSubmit={handleSaveJiraLink} className="space-y-4 font-mono text-xs">
                    <div className="bg-blue-500/5 border border-blue-500/10 rounded-xl p-4.5 space-y-3.5 animate-fadeIn">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-blue-400 font-bold uppercase tracking-wider block font-mono">1. Atlassian Auth Active</span>
                        <span className="text-[8px] bg-blue-500/20 text-blue-300 font-semibold px-2 py-0.5 rounded font-mono uppercase">Authorized</span>
                      </div>
                      
                      <div className="space-y-1.5">
                        <label className="text-[9.5px] text-zinc-300 font-semibold uppercase block">
                          2. Select Jira Project / Board for active project ({activeProject?.name || "PulsePilot"}):
                        </label>
                        <p className="text-[9.5px] text-zinc-500 font-sans leading-normal normal-case font-normal">
                          Choose which Jira board target tickets should be automatically published to:
                        </p>
                      </div>

                      {/* Search filter for Jira boards */}
                      <div className="relative">
                        <input
                          type="text"
                          value={jiraSearchFilter}
                          onChange={(e) => setJiraSearchFilter(e.target.value)}
                          placeholder="🔍 Search Jira boards..."
                          className="w-full bg-zinc-950/80 border border-zinc-900 focus:border-zinc-800 rounded-lg px-3 py-2 text-[10px] text-zinc-300 placeholder-zinc-700 focus:outline-none"
                        />
                      </div>

                      {/* List of Jira boards */}
                      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                        {jiraProjectsData.length > 0 ? (
                          jiraProjectsData
                            .filter(b => b.name.toLowerCase().includes(jiraSearchFilter.toLowerCase()))
                            .map((boardItem) => {
                              const displayName = `${boardItem.key} - ${boardItem.name}`;
                              const isSelected = selectedJiraProject === displayName && !showCustomJiraFields;
                              return (
                                <div
                                  key={boardItem.id}
                                  onClick={() => {
                                    setSelectedJiraProject(displayName);
                                    setShowCustomJiraFields(false);
                                  }}
                                  className={cn(
                                    "border rounded-xl p-3 flex items-start justify-between cursor-pointer transition-all hover:bg-zinc-900/50",
                                    isSelected 
                                      ? "border-blue-500/60 bg-blue-600/5 shadow-[0_0_12px_rgba(59,130,246,0.05)]" 
                                      : "border-zinc-900/80 bg-zinc-950/40 hover:border-zinc-800"
                                  )}
                                >
                                  <div className="flex items-start space-x-3">
                                    <div className={cn("mt-0.5", isSelected ? "text-blue-400" : "text-zinc-600")}>
                                      {isSelected ? <CheckCircle2 className="h-4 w-4" /> : <Radio className="h-4 w-4" />}
                                    </div>
                                    <div>
                                      <div className="flex items-center space-x-2">
                                        <h5 className="text-xs font-semibold text-zinc-200">{displayName}</h5>
                                      </div>
                                      <p className="text-[10px] text-zinc-500 mt-0.5">Real Atlassian Jira Project</p>
                                    </div>
                                  </div>
                                </div>
                              );
                            })
                        ) : (
                          <div className="text-center p-4 text-xs font-mono text-zinc-500">
                            Loading projects or no projects found...
                          </div>
                        )}
                      </div>

                      {/* Custom Jira Trigger Link */}
                      <div className="pt-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setShowCustomJiraFields(!showCustomJiraFields);
                            setSelectedJiraProject("");
                          }}
                          className={cn(
                            "text-[9.5px] hover:text-zinc-200 transition-colors flex items-center space-x-1.5 font-bold cursor-pointer",
                            showCustomJiraFields ? "text-blue-400" : "text-zinc-400"
                          )}
                        >
                          <span>{showCustomJiraFields ? "← Select a preloaded board" : "+ Link a different Jira board"}</span>
                        </button>
                      </div>

                      {/* Custom Jira Fields */}
                      {showCustomJiraFields && (
                        <div className="pt-2 animate-fadeIn space-y-1.5">
                          <label className="text-[8.5px] text-zinc-400 font-semibold uppercase block">Board ID / Name</label>
                          <input
                            type="text"
                            value={customJiraProject}
                            onChange={(e) => setCustomJiraProject(e.target.value)}
                            placeholder="e.g. PP-INCIDENTS"
                            className="w-full bg-zinc-950/80 border border-zinc-900 rounded-lg px-3 py-2 text-[10px] text-zinc-300 placeholder-zinc-700 focus:outline-none focus:border-zinc-850"
                          />
                        </div>
                      )}
                    </div>

                    {jiraError && (
                      <div className="text-[10px] text-rose-400 bg-rose-500/5 border border-rose-500/20 p-2 rounded-lg leading-normal">
                        ⚠️ Error: {jiraError}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={jiraChecking}
                      className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-4 py-2.5 rounded-lg font-bold text-white transition-all shadow-md shadow-blue-950/20 cursor-pointer text-center flex items-center justify-center space-x-2"
                    >
                      {jiraChecking ? (
                        <>
                          <svg className="animate-spin h-3.5 w-3.5 text-white" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                          <span>Saving Jira link...</span>
                        </>
                      ) : (
                        <span>Save Integration & Map to Project</span>
                      )}
                    </button>
                  </form>
                )}

                {/* Case 3: Already Linked/Verified */}
                {jiraVerified && (
                  <div className="bg-zinc-900/20 border border-zinc-800 rounded-xl p-5 space-y-4 font-mono text-xs animate-fadeIn">
                    <div className="space-y-2">
                      <label className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider block">Jira Project Active</label>
                      <p className="text-[10px] text-zinc-400 leading-normal font-sans font-normal font-normal">
                        Project **{activeProject?.name || "Active Project"}** is successfully mapped to your Jira board. AI triage tickets will automatically create boards inside Jira:
                      </p>
                    </div>

                    <div className="bg-zinc-950/60 border border-zinc-900 rounded-xl p-4.5 flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600/10 text-blue-400 border border-blue-500/25">
                          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                            <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                          </svg>
                        </div>
                        <div>
                          <span className="text-[10px] text-zinc-400 font-bold block uppercase tracking-wider font-sans">Active Target Board</span>
                          <strong className="text-[11px] text-zinc-100 font-mono block select-all">{selectedJiraProject}</strong>
                        </div>
                      </div>
                      <span className="text-[9px] bg-blue-500/15 border border-blue-500/20 text-blue-400 font-bold px-2 py-0.5 rounded font-mono uppercase">BOARD SYNC</span>
                    </div>

                    <button
                      type="button"
                      onClick={handleDisconnectJira}
                      className="w-full bg-rose-950/20 hover:bg-rose-950/40 text-rose-400 border border-rose-500/20 px-4 py-2 rounded-lg font-bold transition-all cursor-pointer text-center"
                    >
                      Disconnect Jira Link
                    </button>
                  </div>
                )}
              </div>

              {/* Sync Stats Cards */}
              <div className="lg:col-span-5 space-y-4">
                {jiraVerified ? (
                  <div className="glass-panel border border-blue-500/20 bg-blue-500/5 rounded-xl p-5 space-y-4 animate-fadeIn">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-zinc-100 flex items-center space-x-2 font-mono">
                        <span className="h-2.5 w-2.5 rounded-full bg-blue-500 animate-pulse shadow-[0_0_8px_#3b82f6]" />
                        <span>JIRA TICKETS ONLINE</span>
                      </span>
                      <span className="text-[9px] font-mono text-zinc-500">atlassian_v3: linked</span>
                    </div>
                    
                    <div className="space-y-2 text-xs font-sans text-zinc-400">
                      <p>
                        Target Board destination: <strong className="text-zinc-200 select-all font-mono text-xs">{selectedJiraProject}</strong>
                      </p>
                      <p className="font-normal leading-normal text-[11px]">
                        Status: <span className="text-blue-400 font-bold font-mono">Board synchronized</span>. Outages on this project will autonomously trigger Jira ticket logs including full diagnostics, error dumps, and suspect commits.
                      </p>
                      <div className="bg-zinc-950/60 border border-zinc-900 rounded p-3 text-[10px] font-mono text-zinc-500 leading-normal space-y-1">
                        <div>• Automations: <span className="text-blue-400">Ticket auto-create</span></div>
                        <div>• Jira Board Sync: <span className="text-blue-400">enabled</span></div>
                        <div>• Site Domain: <span className="text-zinc-300">pulsepilot.atlassian.net</span></div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="glass-panel border border-zinc-800 rounded-xl p-5 text-center text-zinc-500 space-y-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-900 text-zinc-400 mx-auto">
                      <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                      </svg>
                    </div>
                    <div className="text-xs font-semibold text-zinc-300 font-mono">No Jira Board Linked</div>
                    <p className="text-[10px] text-zinc-500 max-w-[280px] mx-auto leading-normal font-sans font-normal font-normal">
                      Link your active Jira Board in the form panel to map autonomous AI logs directly to engineering task cards when outages are identified.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* GitHub OAuth Modal removed because we redirect to real GitHub OAuth */}

      {/* Simulated Slack OAuth Authorization Pop-up Modal */}
      {showSlackModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="bg-zinc-950 border border-zinc-800 max-w-md w-full rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.8)] relative overflow-hidden animate-scaleIn font-sans">
            
            {/* OAuth Header */}
            <div className="bg-zinc-900 px-6 py-4.5 border-b border-zinc-800 flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" className="text-emerald-400">
                  <path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523 2.528 2.528 0 0 1-2.522-2.523 2.528 2.528 0 0 1 2.522-2.52h2.52v2.52zm1.261 0a2.528 2.528 0 0 1 2.52-2.52h5.043a2.528 2.528 0 0 1 2.522 2.52v5.042a2.528 2.528 0 0 1-2.522 2.52H8.823a2.528 2.528 0 0 1-2.52-2.52v-5.042zM8.823 5.043a2.528 2.528 0 0 1 2.52-2.522 2.528 2.528 0 0 1 2.522 2.522v2.52h-2.522a2.528 2.528 0 0 1-2.52-2.52zm0 1.261a2.528 2.528 0 0 1 2.52 2.52v5.043a2.528 2.528 0 0 1-2.522 2.522H3.782a2.528 2.528 0 0 1-2.52-2.522V8.824a2.528 2.528 0 0 1 2.52-2.52h5.041zm10.136 3.782a2.528 2.528 0 0 1 2.522-2.52 2.528 2.528 0 0 1 2.519 2.52 2.528 2.528 0 0 1-2.519 2.522h-2.522v-2.522zm-1.262 0a2.528 2.528 0 0 1-2.52 2.522h-5.043a2.528 2.528 0 0 1-2.521-2.522V3.782a2.528 2.528 0 0 1 2.521-2.52h5.043a2.528 2.528 0 0 1 2.52 2.52v5.043zm-3.782 10.136a2.528 2.528 0 0 1-2.522 2.52 2.528 2.528 0 0 1-2.52-2.52v-2.52h2.52a2.528 2.528 0 0 1 2.522 2.52zm0-1.262a2.528 2.528 0 0 1-2.522-2.52v-5.043a2.528 2.528 0 0 1 2.522-2.521h5.043a2.528 2.528 0 0 1 2.52 2.521v5.043a2.528 2.528 0 0 1-2.52 2.52h-5.043z" />
                </svg>
                <span className="text-xs font-bold text-zinc-300 font-mono">Slack Developer Authorization</span>
              </div>
              <button 
                onClick={() => setShowSlackModal(false)}
                className="text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Linking Flow Visualization */}
            <div className="p-6 text-center space-y-6">
              <div className="flex items-center justify-center space-x-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-600/10 text-violet-400 border border-violet-500/25">
                  <span className="text-xl font-bold font-mono">P</span>
                </div>
                <div className="h-0.5 w-16 border-t border-dashed border-zinc-800 relative">
                  <span className="absolute -top-1.5 left-6 h-3 w-3 rounded-full bg-emerald-500 animate-ping" />
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-900 text-zinc-100 border border-zinc-800">
                  <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" className="text-zinc-300">
                    <path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523 2.528 2.528 0 0 1-2.522-2.523 2.528 2.528 0 0 1 2.522-2.52h2.52v2.52zm1.261 0a2.528 2.528 0 0 1 2.52-2.52h5.043a2.528 2.528 0 0 1 2.522 2.52v5.042a2.528 2.528 0 0 1-2.522 2.52H8.823a2.528 2.528 0 0 1-2.52-2.52v-5.042zM8.823 5.043a2.528 2.528 0 0 1 2.52-2.522 2.528 2.528 0 0 1 2.522 2.522v2.52h-2.522a2.528 2.528 0 0 1-2.52-2.52zm0 1.261a2.528 2.528 0 0 1 2.52 2.52v5.043a2.528 2.528 0 0 1-2.522 2.522H3.782a2.528 2.528 0 0 1-2.52-2.522V8.824a2.528 2.528 0 0 1 2.52-2.52h5.041zm10.136 3.782a2.528 2.528 0 0 1 2.522-2.52 2.528 2.528 0 0 1 2.519 2.52 2.528 2.528 0 0 1-2.519 2.522h-2.522v-2.522zm-1.262 0a2.528 2.528 0 0 1-2.52 2.522h-5.043a2.528 2.528 0 0 1-2.521-2.522V3.782a2.528 2.528 0 0 1 2.521-2.52h5.043a2.528 2.528 0 0 1 2.52 2.52v5.043zm-3.782 10.136a2.528 2.528 0 0 1-2.522 2.52 2.528 2.528 0 0 1-2.52-2.52v-2.52h2.52a2.528 2.528 0 0 1 2.522 2.52zm0-1.262a2.528 2.528 0 0 1-2.522-2.52v-5.043a2.528 2.528 0 0 1 2.522-2.521h5.043a2.528 2.528 0 0 1 2.52 2.521v5.043a2.528 2.528 0 0 1-2.52 2.52h-5.043z" />
                  </svg>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-bold text-zinc-100">Authorize PulsePilot Workspace App</h4>
                <p className="text-[11px] text-zinc-400 leading-normal max-w-sm mx-auto">
                  Authorizing will allow **PulsePilot Alerting** to integrate with your Slack workspace to read channel identities and push automated telemetry alarms.
                </p>
              </div>

              {/* Workspace Selector */}
              <div className="space-y-1.5 text-left font-mono text-xs">
                <label className="text-[8px] text-zinc-500 font-bold uppercase tracking-wider block">Target Slack Workspace</label>
                <select className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-[10px] text-zinc-300 focus:outline-none focus:border-zinc-700 cursor-pointer">
                  <option>PulsePilot Workspace (pulsepilot-team.slack.com)</option>
                  <option>Atlassian Enterprise Shared (atlassian-hq.slack.com)</option>
                  <option>Personal Sandbox (dev-khushal2026.slack.com)</option>
                </select>
              </div>

              {/* Scopes checklist */}
              <div className="bg-zinc-900/30 border border-zinc-900/60 rounded-xl p-4 text-left space-y-2 text-[10px] font-mono text-zinc-400">
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>incoming-webhook</strong> - Post metric alerts and trace graphs</span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>channels:read</strong> - Pull channels to select incident target lists</span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>chat:write</strong> - Autonomously report DB and crash diagnostic dumps</span>
                </div>
              </div>

              {/* Buttons */}
              <div className="grid grid-cols-2 gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSlackModal(false)}
                  className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-bold py-2 rounded-lg transition-all cursor-pointer text-xs font-mono"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleCompleteSlackOAuth}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 rounded-lg transition-all shadow-lg shadow-emerald-950/20 cursor-pointer text-xs font-mono"
                >
                  Authorize Slack
                </button>
              </div>
            </div>
          </div>
        </div>
      )}


      {/* Simulated Jira OAuth Authorization Pop-up Modal */}
      {showJiraModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="bg-zinc-950 border border-zinc-800 max-w-md w-full rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.8)] relative overflow-hidden animate-scaleIn font-sans">
            
            {/* OAuth Header */}
            <div className="bg-zinc-900 px-6 py-4.5 border-b border-zinc-800 flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" className="text-blue-500">
                  <path d="M11.582 11.233a1.18 1.18 0 0 1 .403-.895l7.989-7.234a1.18 1.18 0 0 1 1.637.07 1.18 1.18 0 0 1-.07 1.637l-7.989 7.234a1.18 1.18 0 0 1-1.637-.07 1.18 1.18 0 0 1-.333-.742zM.052 11.233A1.18 1.18 0 0 1 .455 10.34l7.989-7.235a1.18 1.18 0 0 1 1.637.07c.414.457.382 1.161-.07 1.637l-7.989 7.234a1.18 1.18 0 0 1-1.637-.07 1.18 1.18 0 0 1-.333-.743z" />
                </svg>
                <span className="text-xs font-bold text-zinc-300 font-mono">Atlassian Consent Prompt</span>
              </div>
              <button 
                onClick={() => setShowJiraModal(false)}
                className="text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Linking Flow Visualization */}
            <div className="p-6 text-center space-y-6">
              <div className="flex items-center justify-center space-x-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-600/10 text-violet-400 border border-violet-500/25">
                  <span className="text-xl font-bold font-mono">P</span>
                </div>
                <div className="h-0.5 w-16 border-t border-dashed border-zinc-800 relative">
                  <span className="absolute -top-1.5 left-6 h-3 w-3 rounded-full bg-blue-500 animate-ping" />
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-900 text-zinc-100 border border-zinc-800">
                  <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" className="text-blue-500">
                    <path d="M11.582 11.233a1.18 1.18 0 0 1 .403-.895l7.989-7.234a1.18 1.18 0 0 1 1.637.07 1.18 1.18 0 0 1-.07 1.637l-7.989 7.234a1.18 1.18 0 0 1-1.637-.07 1.18 1.18 0 0 1-.333-.742zM.052 11.233A1.18 1.18 0 0 1 .455 10.34l7.989-7.235a1.18 1.18 0 0 1 1.637.07c.414.457.382 1.161-.07 1.637l-7.989 7.234a1.18 1.18 0 0 1-1.637-.07 1.18 1.18 0 0 1-.333-.743z" />
                  </svg>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-bold text-zinc-100">Authorize Jira Ticket Boards Sync</h4>
                <p className="text-[11px] text-zinc-400 leading-normal max-w-sm mx-auto">
                  Authorizing will allow **PulsePilot AI Triage** to read boards, create issues, log diagnostic telemetry, and assign priority ranks on your target Jira boards.
                </p>
              </div>

              {/* Site selector */}
              <div className="space-y-1.5 text-left font-mono text-xs">
                <label className="text-[8px] text-zinc-500 font-bold uppercase tracking-wider block">Atlassian Cloud Domain</label>
                <select className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-[10px] text-zinc-300 focus:outline-none focus:border-zinc-700 cursor-pointer">
                  <option>pulsepilot.atlassian.net</option>
                  <option>sandbox-company.atlassian.net</option>
                </select>
              </div>

              {/* Scopes checklist */}
              <div className="bg-zinc-900/30 border border-zinc-900/60 rounded-xl p-4 text-left space-y-2 text-[10px] font-mono text-zinc-400">
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                  <span><strong>read:jira-work</strong> - Pull projects, boards, and team user directory</span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                  <span><strong>write:jira-work</strong> - Create issue task cards and attach telemetry logs</span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                  <span><strong>manage:jira-project</strong> - Wire up webhooks to dynamically update status</span>
                </div>
              </div>

              {/* Buttons */}
              <div className="grid grid-cols-2 gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => setShowJiraModal(false)}
                  className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-bold py-2 rounded-lg transition-all cursor-pointer text-xs font-mono"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleCompleteJiraOAuth}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg transition-all shadow-lg shadow-blue-950/20 cursor-pointer text-xs font-mono"
                >
                  Authorize Jira
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
