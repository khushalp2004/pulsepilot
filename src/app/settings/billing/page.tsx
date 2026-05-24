"use client";

import React from "react";
import WorkspaceLayout from "@/components/WorkspaceLayout";
import BillingPortal from "@/components/BillingPortal";

export default function BillingSettings() {
  return (
    <WorkspaceLayout>
      <div className="w-full space-y-12 font-sans animate-fadeIn relative z-10">
        <div className="animate-fadeIn">
          <BillingPortal />
        </div>
      </div>
    </WorkspaceLayout>
  );
}
