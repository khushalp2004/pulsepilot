"use client";

import React, { useState } from "react";
import WorkspaceLayout from "@/components/WorkspaceLayout";
import { useSimulation } from "@/context/SimulationContext";
import { 
  Building2, Users, Trash2, Edit3, UserPlus, Save, X, ShieldAlert 
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/layout/PageHeader";
import { DashboardSection } from "@/components/layout/DashboardSection";
import { Card } from "@/components/layout/Card";

export default function WorkspaceSettings() {
  const { 
    members,
    activeOrg, 
    updateOrganization,
    deleteOrganization,
    addMember,
    removeMember
  } = useSimulation();

  // Edit / Input States
  const [isEditingOrgName, setIsEditingOrgName] = useState(false);
  const [orgNameInput, setOrgNameInput] = useState(activeOrg ? activeOrg.name : "");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("Developer");

  const filteredMembers = members.filter(m => m.org_id === activeOrg?.id);

  const handleSaveOrgName = async () => {
    if (activeOrg && orgNameInput.trim()) {
      await updateOrganization(activeOrg.id, orgNameInput.trim());
      setIsEditingOrgName(false);
    }
  };

  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (activeOrg && inviteEmail.trim()) {
      await addMember(inviteEmail.trim(), inviteRole);
      setInviteEmail("");
    }
  };

  return (
    <WorkspaceLayout>
      <div className="w-full space-y-12 font-sans animate-fadeIn relative z-10">
        
        <PageHeader 
          icon={Building2}
          title="Workspace Profile"
          description="Manage organization details, team members, and access roles."
        />

        <div className="space-y-8 animate-fadeIn">
          <DashboardSection title="Organization Profile">
            {!activeOrg ? (
              <Card className="text-center text-zinc-500 font-mono text-xs">
                Please select or create an organization first.
              </Card>
            ) : (
              <Card>
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 font-mono">
                  <div className="flex-1 space-y-2">
                    <label className="block text-[10px] text-zinc-500 font-semibold uppercase tracking-widest">
                      Organization Name
                    </label>
                    <div className="flex items-center space-x-2">
                      <Building2 className="h-4 w-4 text-zinc-500" />
                      {isEditingOrgName ? (
                        <input
                          type="text"
                          value={orgNameInput}
                          onChange={(e) => setOrgNameInput(e.target.value)}
                          className="bg-[#111] border border-white/5 rounded px-2.5 py-1 text-xs text-zinc-100 font-mono focus:outline-none focus:border-white/20 outline-none w-full max-w-sm transition-colors"
                        />
                      ) : (
                        <span className="text-sm font-bold text-white font-sans">{activeOrg.name}</span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2 shrink-0">
                    {isEditingOrgName ? (
                      <>
                        <button
                          onClick={handleSaveOrgName}
                          className="bg-white hover:bg-zinc-200 text-[#050505] font-sans text-xs font-bold px-3 py-1.5 rounded transition flex items-center gap-1 cursor-pointer"
                        >
                          <Save className="h-3.5 w-3.5" /> Save
                        </button>
                        <button
                          onClick={() => {
                            setIsEditingOrgName(false);
                            setOrgNameInput(activeOrg.name);
                          }}
                          className="bg-[#111] border border-white/5 hover:bg-white/5 text-zinc-400 font-sans text-xs font-bold px-3 py-1.5 rounded transition flex items-center gap-1 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" /> Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => {
                          setOrgNameInput(activeOrg.name);
                          setIsEditingOrgName(true);
                        }}
                        className="bg-[#111] border border-white/5 hover:bg-white/5 text-zinc-300 font-sans text-xs font-bold px-3 py-1.5 rounded transition flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Rename Org
                      </button>
                    )}
                  </div>
                </div>
              </Card>
            )}
          </DashboardSection>

          {/* Team Members List */}
          {activeOrg && (
            <DashboardSection title="Team Member Management">
              <Card className="space-y-6">
                {/* Invite Member form */}
                <form onSubmit={handleInviteMember} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                  <div className="sm:col-span-6 space-y-1.5">
                    <label className="block text-[10px] text-zinc-500 font-mono font-bold uppercase tracking-widest">
                      Invite Member Email
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="collaborator@company.com"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      className="w-full bg-[#111] border border-white/5 focus:border-white/20 rounded-md px-3 py-2 text-xs font-mono text-zinc-200 outline-none transition-colors"
                    />
                  </div>
                  
                  <div className="sm:col-span-4 space-y-1.5">
                    <label className="block text-[10px] text-zinc-500 font-mono font-bold uppercase tracking-widest">
                      Workspace Role
                    </label>
                    <select
                      value={inviteRole}
                      onChange={(e) => setInviteRole(e.target.value)}
                      className="w-full bg-[#111] border border-white/5 focus:border-white/20 rounded-md px-3 py-2 text-xs font-mono text-zinc-200 outline-none transition-colors"
                    >
                      <option value="Admin">Admin</option>
                      <option value="Developer">Developer</option>
                      <option value="Viewer">Viewer</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      className="w-full bg-white hover:bg-zinc-200 text-[#050505] font-sans text-xs font-bold py-2 rounded-md transition flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <UserPlus className="h-3.5 w-3.5" /> Invite
                    </button>
                  </div>
                </form>

                {/* Members Table */}
                <div className="border border-white/5 rounded-lg overflow-x-auto relative z-10">
                  <table className="w-full border-collapse text-left font-mono text-[11px] text-zinc-300">
                    <thead>
                      <tr className="bg-[#111] border-b border-white/5 text-zinc-500 uppercase tracking-widest text-[9px] font-bold">
                        <th className="p-3">Email Address</th>
                        <th className="p-3">Access Role</th>
                        <th className="p-3">Joined Date</th>
                        <th className="p-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredMembers.map((member) => (
                        <tr key={member.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                          <td className="p-3 font-semibold text-white select-all font-sans tracking-tight">{member.email}</td>
                          <td className="p-3">
                            <span className={cn(
                              "px-2 py-0.5 rounded text-[10px] font-bold",
                              member.role === "Owner" ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" :
                              member.role === "Admin" ? "bg-purple-500/10 text-purple-400 border border-purple-500/20" :
                              member.role === "Developer" ? "bg-blue-500/10 text-blue-400 border border-blue-500/20" :
                              "bg-[#111] text-zinc-400 border border-white/5"
                            )}>
                              {member.role}
                            </span>
                          </td>
                          <td className="p-3 text-zinc-500">
                            {new Date(member.created_at).toLocaleDateString()}
                          </td>
                          <td className="p-3 text-right">
                            {member.role !== "Owner" ? (
                              <button
                                onClick={() => removeMember(member.id)}
                                className="text-zinc-500 hover:text-rose-400 p-1 rounded hover:bg-rose-500/10 hover:border-rose-500/20 border border-transparent transition-colors cursor-pointer"
                                title="Revoke Membership"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            ) : (
                              <span className="text-[10px] text-zinc-600 font-semibold italic">Org Root</span>
                            )}
                          </td>
                        </tr>
                      ))}
                      {filteredMembers.length === 0 && (
                        <tr>
                          <td colSpan={4} className="p-6 text-center text-zinc-600">
                            No members active in organization.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </Card>
            </DashboardSection>
          )}

          {/* Danger Zone */}
          {activeOrg && (
            <DashboardSection title="Danger Zone">
              <Card className="border-rose-500/20 bg-rose-500/5 shadow-2xl relative overflow-hidden group hover:border-rose-500/40">
                <div className="absolute inset-0 bg-[linear-gradient(45deg,rgba(244,63,94,0.03)_25%,transparent_25%,transparent_50%,rgba(244,63,94,0.03)_50%,rgba(244,63,94,0.03)_75%,transparent_75%,transparent)] bg-[length:24px_24px] pointer-events-none" />
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10 font-mono">
                  <div className="space-y-1">
                    <span className="text-xs text-rose-400 font-bold block font-sans tracking-tight">Delete this Organization</span>
                    <span className="text-[10px] text-zinc-500 block max-w-lg leading-normal font-sans">
                      Once deleted, all projects, API credentials, and historic telemetry log databases associated with organization **{activeOrg.name}** will be permanently erased. This cannot be undone.
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      if (confirm(`Are you absolutely sure you want to delete ${activeOrg.name}? This will delete all its projects and logs.`)) {
                        deleteOrganization(activeOrg.id);
                      }
                    }}
                    className="bg-rose-500 hover:bg-rose-600 text-white font-sans text-xs font-bold px-4 py-2 rounded-md transition cursor-pointer shrink-0"
                  >
                    Delete Organization
                  </button>
                </div>
              </Card>
            </DashboardSection>
          )}

        </div>
      </div>
    </WorkspaceLayout>
  );
}
