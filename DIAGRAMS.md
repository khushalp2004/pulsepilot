# PulsePilot AI Diagrams

This document contains architectural and workflow diagrams for PulsePilot AI, utilizing Mermaid.js for visual rendering.

## 1. Incident Lifecycle (State Transition Diagram)

This diagram shows how an incident progresses through various states in the PulsePilot system—from the moment an anomaly is detected until it is successfully resolved and closed.

```mermaid
stateDiagram-v2
    [*] --> Active : Anomaly Detected
    
    Active --> Investigating : AI Diagnosis Triggered
    Active --> Resolved : Auto-Remediated
    
    Investigating --> Active : Diagnosis Failed / Needs Human
    Investigating --> SuggestedFixReady : Root Cause Found
    
    SuggestedFixReady --> ApplyingFix : Admin Approves Fix
    ApplyingFix --> Resolved : Fix Successful
    ApplyingFix --> Active : Fix Failed
    
    Resolved --> Closed : Verification Passed
    Resolved --> Active : Issue Recurred
    
    Closed --> [*]
```

## 2. Telemetry Ingestion & AI Diagnosis (Sequence Diagram)

This sequence diagram outlines the exact flow of data when a log is sent to PulsePilot, parsed, analyzed by LangChain, and dispatched as an alert to Slack.

```mermaid
sequenceDiagram
    autonumber
    actor Client as External Service (e.g. Datadog/Sentry)
    participant API as Next.js API (/api/telemetry)
    participant DB as Supabase (PostgreSQL)
    participant AI as LangChain / LLM
    participant Slack as Slack Webhook
    
    Client->>API: POST /api/telemetry (Logs Data)
    API->>API: Validate API Key & Payload
    API->>DB: Insert into `telemetry_logs`
    DB-->>API: Confirm Insertion
    
    alt is Anomaly?
        API->>DB: Create new `incident` (Status: Active)
        API->>AI: Trigger Diagnosis (Send Redacted Logs)
        AI-->>API: Return Root Cause & Suggested Fix
        API->>DB: Update `incident` with AI findings
        API->>Slack: Dispatch Alert with Suggested Fix
    end
    
    API-->>Client: 200 OK
```

## 3. High-Level Data Flow (Data Flow Diagram - DFD)

This Data Flow Diagram illustrates how information enters the PulsePilot ecosystem, where it is stored, and how it is consumed by the AI engine and human users.

```mermaid
flowchart TD
    %% External Entities
    Sentry["Sentry (Errors)"]
    Datadog["Datadog (Metrics)"]
    Custom["Custom SDK / Webhook"]
    Admin["Dashboard Admin User"]
    SlackAlert["Slack / Email Alerts"]

    %% Processes (Next.js API Layer)
    Ingest["Ingestion Engine\n(/api/telemetry)"]
    Cluster["Log Clustering\n(logClustered.ts)"]
    PII["PII Redaction\n(piiRedactor.ts)"]
    DashboardAPI["Dashboard Data API"]

    %% Data Stores
    Supabase[("Supabase\n(PostgreSQL)")]

    %% External System
    LLM{"LangChain LLM\n(Gemini / Groq)"}

    %% Flow of data
    Sentry -->|Webhook| Ingest
    Datadog -->|Webhook| Ingest
    Custom -->|POST| Ingest

    Ingest -->|Raw Logs| Supabase
    Ingest -->|Batch Logs| Cluster
    
    Cluster --> PII
    PII -->|Scrubbed Logs| LLM
    
    LLM -->|Analysis & Fixes| Supabase
    
    Supabase --> DashboardAPI
    DashboardAPI --> Admin
    
    Supabase -->|Incident Triggers| SlackAlert
```
