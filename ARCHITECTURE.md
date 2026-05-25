# System Architecture

PulsePilot AI is built as a modern, serverless Next.js application that uses React for the frontend and API Routes for the backend. It leverages Supabase for data persistence and LangChain for AI integration.

## Tech Stack

- **Frontend**: Next.js 13+ (App Router), React, Tailwind CSS, Framer Motion, Recharts.
- **Backend**: Next.js API Routes (Serverless Functions).
- **Database**: Supabase (PostgreSQL) with Row Level Security (RLS).
- **AI Integration**: LangChain (Support for Google GenAI and Groq).
- **Payments**: Stripe.

## Folder Structure

The project code is primarily located in the `src/` directory, following Next.js App Router conventions:

- `src/app`: Contains the application pages (e.g., Dashboard, Incidents, Settings) and API routes (`/api`).
- `src/app/api`: All serverless backend logic, including AI diagnosis, integrations, and telemetry ingestion.
- `src/components`: Reusable React components (e.g., `AIChat`, `AIAnalysis`, `Dashboard`).
- `src/context`: React context providers for global state (Auth, Simulation, Toasts).
- `src/lib`: Core utility functions, Supabase client initialization, AI utilities (like `piiRedactor.ts` and `logClustered.ts`), and plan gating (`planGate.ts`).
- `src/data`: Static files, like `runbooks.md` for AI reference.

## Data Layer (Supabase Schema)

The platform relies on a clean PostgreSQL schema with 5 primary tables, linked by foreign key constraints:

1. **organizations**: Represents a tenant.
2. **projects**: Associated with an organization, holds unique API keys for ingestion.
3. **org_members**: Users belonging to an organization.
4. **incidents**: Auto-generated or manual incidents, tracking severity, root cause, and suggested fixes.
5. **telemetry_logs**: Core ingestion target. Contains paths, status codes, response times, and is optionally linked to an incident.

Row Level Security (RLS) policies govern access to these tables. Ensure you maintain these correctly for production use.

## AI Layer

PulsePilot AI uses LangChain to connect telemetry data with LLMs.
- When an incident is flagged, the AI components (e.g. `src/app/api/ai/diagnose/route.ts`) fetch recent telemetry logs.
- `src/lib/piiRedactor.ts` is used to scrub personally identifiable information from logs before sending them to external LLMs.
- `src/lib/logClustered.ts` aggregates redundant log messages so the LLM focuses on unique patterns rather than noise.
