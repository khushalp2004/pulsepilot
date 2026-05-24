"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function TestAppPage() {
  const router = useRouter();
  
  useEffect(() => {
    router.replace("/integration-guide");
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 font-mono text-zinc-500 text-xs">
      Redirecting to Integration Guide...
    </div>
  );
}
