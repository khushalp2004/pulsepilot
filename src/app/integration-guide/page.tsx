"use client";

import React, { useState } from "react";
import WorkspaceLayout from "@/components/WorkspaceLayout";
import { useSimulation } from "@/context/SimulationContext";
import { Terminal, Copy, Check, Info, Code, Play, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export default function IntegrationGuide() {
  const { activeProject } = useSimulation();
  const [activeTab, setActiveTab] = useState<"express" | "next" | "python">("express");
  const [copied, setCopied] = useState<string | null>(null);

  const apiKey = activeProject ? activeProject.api_key : "pp_key_dev_default";

  const expressCode = `// 1. Install dependencies
// npm install express axios

const express = require('express');
const axios = require('axios');
const app = express();

// 2. Instrument PulsePilot Telemetry SDK Interceptor
app.use((req, res, next) => {
  const startTime = Date.now();

  // Capture original res.send to inspect response size/errors
  const originalSend = res.send;
  let responseBody = '';
  res.send = function(chunk, ...args) {
    if (chunk) responseBody = chunk.toString();
    return originalSend.apply(res, [chunk, ...args]);
  };

  res.on('finish', () => {
    const latency = Date.now() - startTime;
    
    const telemetryPayload = {
      apiKey: "${apiKey}",
      timestamp: new Date().toISOString(),
      method: req.method,
      path: req.originalUrl || req.url,
      statusCode: res.statusCode,
      responseTime: latency,
      service: "${activeProject ? activeProject.name : "My-Express-API"}",
      message: res.statusCode >= 400 ? responseBody : 'Request processed successfully'
    };

    // Ship telemetry logs asynchronously (do not block client response thread)
    axios.post('http://localhost:3000/api/telemetry', telemetryPayload, {
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': '${apiKey}'
      }
    }).catch(err => {
      console.error('PulsePilot Telemetry SDK Post Failed:', err.message);
    });
  });

  next();
});

// Your API endpoints...
app.post('/api/checkout', (req, res) => {
  res.json({ success: true, message: "Checkout completed" });
});

app.listen(4000);`;

  const nextCode = `// 1. Create a Telemetry Wrapper (e.g., lib/pulsepilot.ts)
import { NextRequest, NextResponse } from 'next/server';

export function withPulsePilot(handler: Function, serviceName: string) {
  return async (request: NextRequest, ...args: any[]) => {
    const startTime = Date.now();
    let statusCode = 200;
    let message = 'Request processed successfully';
    
    try {
      const response = await handler(request, ...args);
      statusCode = response.status;
      return response;
    } catch (err: any) {
      statusCode = 500;
      message = err.message || 'Internal Server Error';
      return NextResponse.json({ error: message }, { status: statusCode });
    } finally {
      const latency = Date.now() - startTime;
      
      // Dispatch log asynchronously in the background
      fetch('http://localhost:3000/api/telemetry', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': '${apiKey}'
        },
        body: JSON.stringify({
          apiKey: "${apiKey}",
          timestamp: new Date().toISOString(),
          method: request.method,
          path: request.nextUrl.pathname,
          statusCode,
          responseTime: latency,
          service: serviceName,
          message
        })
      }).catch(err => {
        console.error('PulsePilot Ingest Failure:', err);
      });
    }
  };
}

// 2. Wrap your Next.js API Route Handlers (app/api/checkout/route.ts)
// export const POST = withPulsePilot(async (request: NextRequest) => {
//   return NextResponse.json({ success: true });
// }, "Checkout-Service");`;

  const pythonCode = `# Install dependencies: pip install fastapi requests
import time
import requests
from fastapi import FastAPI, Request

app = FastAPI()

@app.middleware("http")
async def pulsepilot_telemetry_sdk(request: Request, call_next):
    start_time = time.time()
    
    # Process request
    response = await call_next(request)
    
    latency = int((time.time() - start_time) * 1000)
    
    telemetry_payload = {
        "apiKey": "${apiKey}",
        "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "method": request.method,
        "path": request.url.path,
        "statusCode": response.status_code,
        "responseTime": latency,
        "service": "${activeProject ? activeProject.name : "FastAPI-Service"}",
        "message": "FastAPI execution completed" if response.status_code < 400 else "FastAPI request threw exception"
    }
    
    # Post telemetry logs
    try:
        requests.post(
            "http://localhost:3000/api/telemetry",
            json=telemetry_payload,
            headers={"x-api-key": "${apiKey}"},
            timeout=1
        )
    except Exception as e:
        print(f"PulsePilot SDK transmit error: {e}")
        
    return response`;

  const handleCopy = (code: string, tab: string) => {
    navigator.clipboard.writeText(code);
    setCopied(tab);
    setTimeout(() => setCopied(null), 2000);
  };

  const getCodeForTab = () => {
    if (activeTab === "express") return expressCode;
    if (activeTab === "next") return nextCode;
    return pythonCode;
  };

  return (
    <WorkspaceLayout>
      <div className="mx-auto max-w-4xl px-6 py-10 space-y-8 font-sans">
        
        {/* Header Block */}
        <div className="space-y-2">
          <div className="flex items-center space-x-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-600/10 text-violet-400 border border-violet-500/20">
              <Terminal className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-100">Telemetry SDK Integration Guide</h1>
          </div>
          <p className="text-xs text-zinc-400 max-w-2xl leading-relaxed">
            Connect any external application to **PulsePilot AI**. By instrumenting your server backend with our telemetry request interceptor, metrics and error traces will feed immediately into your dashboard.
          </p>
        </div>

        {/* Credentials Card */}
        <div className="glass-panel rounded-xl border border-zinc-900 bg-zinc-950/40 p-5 space-y-4 font-mono">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[10px] text-zinc-500 font-semibold uppercase block">Active Target Project</span>
              <span className="text-xs text-zinc-200 font-bold block">{activeProject ? activeProject.name : "None"}</span>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] text-zinc-500 font-semibold uppercase block">API Key credentials</span>
              <div className="flex items-center space-x-2 bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1">
                <code className="text-xs text-violet-400 select-all">{apiKey}</code>
              </div>
            </div>
          </div>
        </div>

        {/* Integration Guides Tabs */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
            <div className="flex space-x-1">
              {["express", "next", "python"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab as any)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-semibold font-mono transition-all capitalize",
                    activeTab === tab
                      ? "bg-violet-600/10 text-violet-400 border border-violet-500/30"
                      : "text-zinc-500 hover:text-zinc-300 border border-transparent"
                  )}
                >
                  {tab === "express" ? "Express.js (Node)" : tab === "next" ? "Next.js Route" : "FastAPI (Python)"}
                </button>
              ))}
            </div>

            <button
              onClick={() => handleCopy(getCodeForTab(), activeTab)}
              className="flex items-center space-x-1.5 rounded-lg border border-zinc-800 bg-zinc-900/60 hover:bg-zinc-900 px-3 py-1.5 text-[11px] text-zinc-300 transition-all font-mono"
            >
              {copied === activeTab ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Code Snippet</span>
                </>
              )}
            </button>
          </div>

          <div className="rounded-xl border border-zinc-800/80 bg-zinc-950 p-5 font-mono text-xs text-zinc-400 overflow-x-auto leading-relaxed shadow-inner relative">
            <div className="absolute top-3 right-3 flex items-center space-x-1 text-[9px] text-zinc-600 bg-zinc-900 border border-zinc-850 px-2 py-0.5 rounded select-none">
              <Code className="h-3 w-3" />
              <span>{activeTab === "python" ? "python" : "javascript"}</span>
            </div>
            <pre className="mt-2 select-text">{getCodeForTab()}</pre>
          </div>
        </div>

        {/* Integration Instructions Alert */}
        <div className="rounded-xl border border-zinc-900 bg-zinc-900/15 p-4 flex items-start space-x-3.5 text-xs text-zinc-400 leading-normal">
          <Info className="h-5 w-5 text-violet-400 shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <span className="font-bold text-zinc-200 block font-mono">Real-Time WebSocket Syncing</span>
            <p>
              Once code is added to your application, any API call trigger will push telemetry data to <code className="text-violet-400 font-mono">http://localhost:3000/api/telemetry</code>. PulsePilot catches logs immediately and refreshes the live monitoring charts without needing manual page reloads.
            </p>
          </div>
        </div>

      </div>
    </WorkspaceLayout>
  );
}
