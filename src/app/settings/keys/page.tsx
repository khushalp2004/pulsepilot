"use client";

import React, { useState } from "react";
import WorkspaceLayout from "@/components/WorkspaceLayout";
import { useSimulation } from "@/context/SimulationContext";
import { 
  Plus, FolderOpen, Save, X, Edit3, Copy, Check, Trash2
} from "lucide-react";

export default function KeysSettings() {
  const { 
    activeOrg, 
    projects,
    createProject,
    updateProject,
    deleteProject
  } = useSimulation();

  // Project Tab States
  const [newProjName, setNewProjName] = useState("");
  const [editingProjId, setEditingProjId] = useState<string | null>(null);
  const [editingProjName, setEditingProjName] = useState("");
  const [keyCopied, setKeyCopied] = useState<string | null>(null);

  const filteredProjects = projects.filter(p => p.org_id === activeOrg?.id);

  const handleCopyKey = (key: string) => {
    navigator.clipboard.writeText(key);
    setKeyCopied(key);
    setTimeout(() => setKeyCopied(null), 2000);
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newProjName.trim()) {
      await createProject(newProjName.trim());
      setNewProjName("");
    }
  };

  const handleStartEditProj = (id: string, currentName: string) => {
    setEditingProjId(id);
    setEditingProjName(currentName);
  };

  const handleSaveProjName = async (id: string) => {
    if (editingProjName.trim()) {
      await updateProject(id, editingProjName.trim());
      setEditingProjId(null);
    }
  };

  return (
    <WorkspaceLayout>
      <div className="mx-auto max-w-7xl px-6 lg:px-8 py-10 space-y-12 font-sans animate-fadeIn">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/5">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <FolderOpen className="h-5 w-5 text-white" />
              <h1 className="text-2xl font-bold tracking-tight text-white font-sans">Projects & API Keys</h1>
            </div>
            <p className="text-xs text-zinc-400">
              Manage your projects and generate telemetry API keys for your applications.
            </p>
          </div>
        </div>

        <div className="space-y-8 animate-fadeIn">
          {/* Create Project Section */}
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-white font-sans tracking-tight flex items-center gap-1.5">
              <Plus className="h-4 w-4 text-zinc-400" /> Create Workspace Project
            </h2>

            {!activeOrg ? (
              <div className="bg-[#0a0a0a] border border-white/5 rounded-xl p-6 text-center text-zinc-500 font-mono text-xs">
                Create or select an organization first.
              </div>
            ) : (
              <div className="bg-[#0a0a0a] border border-white/5 shadow-2xl rounded-xl p-5 relative overflow-hidden group">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white/[0.03] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                <form onSubmit={handleCreateProject} className="flex flex-col sm:flex-row items-end gap-3 font-mono relative z-10">
                  <div className="flex-1 space-y-1.5 w-full">
                    <label className="block text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
                      New Project Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Checkout-Service, Auth-Gateway, etc."
                      value={newProjName}
                      onChange={(e) => setNewProjName(e.target.value)}
                      className="w-full bg-[#111] border border-white/5 focus:border-white/20 rounded-md px-3 py-2 text-xs text-zinc-200 outline-none transition-colors"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-white hover:bg-zinc-200 text-[#050505] font-sans text-xs font-bold py-2 px-5 rounded-md transition flex items-center gap-1 cursor-pointer shrink-0 w-full sm:w-auto h-9"
                  >
                    <Plus className="h-4 w-4" /> Create Project
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Projects list */}
          {activeOrg && (
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-white font-sans tracking-tight flex items-center gap-1.5">
                <FolderOpen className="h-4 w-4 text-zinc-400" /> Organization Projects
              </h2>

              <div className="bg-[#0a0a0a] border border-white/5 shadow-2xl rounded-xl overflow-hidden p-5 relative group">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-white/[0.03] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                <div className="border border-white/5 rounded-lg overflow-x-auto relative z-10">
                  <table className="w-full border-collapse text-left font-mono text-[11px] text-zinc-300">
                    <thead>
                      <tr className="bg-[#111] border-b border-white/5 text-zinc-500 uppercase tracking-widest text-[9px] font-bold">
                        <th className="p-3">Project Name</th>
                        <th className="p-3">Project API Key Credentials (x-api-key)</th>
                        <th className="p-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProjects.map((proj) => (
                        <tr key={proj.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                          <td className="p-3 font-semibold text-white select-all font-sans tracking-tight">
                            {editingProjId === proj.id ? (
                              <div className="flex items-center space-x-1">
                                <input
                                  type="text"
                                  value={editingProjName}
                                  onChange={(e) => setEditingProjName(e.target.value)}
                                  className="bg-[#111] border border-white/5 rounded px-2 py-0.5 text-xs text-zinc-200 outline-none focus:border-white/20 font-mono transition-colors"
                                />
                                <button
                                  onClick={() => handleSaveProjName(proj.id)}
                                  className="p-1 text-emerald-400 hover:bg-[#111] rounded"
                                  title="Save name"
                                >
                                  <Save className="h-3 w-3" />
                                </button>
                                <button
                                  onClick={() => setEditingProjId(null)}
                                  className="p-1 text-zinc-500 hover:bg-[#111] rounded"
                                  title="Cancel"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center space-x-2">
                                <span>{proj.name}</span>
                                <button
                                  onClick={() => handleStartEditProj(proj.id, proj.name)}
                                  className="p-0.5 text-zinc-600 hover:text-zinc-300 rounded cursor-pointer"
                                  title="Rename project"
                                >
                                  <Edit3 className="h-3 w-3" />
                                </button>
                              </div>
                            )}
                          </td>
                          <td className="p-3">
                            <div className="flex items-center space-x-2 bg-[#111] border border-white/5 rounded-md px-2.5 py-1 max-w-sm select-all">
                              <code className="text-zinc-300 text-[10.5px] break-all select-all font-semibold">{proj.api_key}</code>
                              <button
                                onClick={() => handleCopyKey(proj.api_key)}
                                className="p-1 text-zinc-500 hover:text-white rounded hover:bg-white/10 shrink-0 cursor-pointer ml-auto transition-colors"
                                title="Copy API Key"
                              >
                                {keyCopied === proj.api_key ? (
                                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )}
                              </button>
                            </div>
                          </td>
                          <td className="p-3 text-right">
                            <button
                              onClick={() => {
                                if (confirm(`Are you sure you want to delete project ${proj.name}?`)) {
                                  deleteProject(proj.id);
                                }
                              }}
                              className="text-zinc-500 hover:text-rose-400 p-1 rounded hover:bg-rose-500/10 hover:border-rose-500/20 border border-transparent transition-colors cursor-pointer"
                              title="Delete Project"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                      {filteredProjects.length === 0 && (
                        <tr>
                          <td colSpan={3} className="p-6 text-center text-zinc-600">
                            No projects configured in organization.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </WorkspaceLayout>
  );
}
