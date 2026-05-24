"use client";

import React from "react";
import WorkspaceLayout from "@/components/WorkspaceLayout";
import BillingPortal from "@/components/BillingPortal";

export default function BillingSettings() {
  return (
    <WorkspaceLayout>
      <div className="mx-auto max-w-7xl px-6 lg:px-8 py-10 space-y-12 font-sans animate-fadeIn">
        <div className="animate-fadeIn">
          <BillingPortal />
        </div>
      </div>
    </WorkspaceLayout>
  );
}
