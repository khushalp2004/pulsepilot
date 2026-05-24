"use client";

import React from "react";
import Dashboard from "@/components/Dashboard";
import WorkspaceLayout from "@/components/WorkspaceLayout";

export default function DashboardPage() {
  return (
    <WorkspaceLayout>
      <div className="pb-12">
        <Dashboard />
      </div>
    </WorkspaceLayout>
  );
}
