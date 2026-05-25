# PulsePilot AI

PulsePilot AI is an intelligent observability and telemetry management platform. It seamlessly ingests API telemetry logs, monitors performance, and leverages LangChain-powered AI (using Google GenAI/Groq) to automatically detect incidents, identify root causes, and recommend actionable fixes. By automating incident management and root cause analysis, PulsePilot AI helps engineering teams maintain high reliability and rapidly mitigate downtime.

## Key Features

- **Telemetry Ingestion**: Collect logs and performance metrics from Datadog, Sentry, or custom webhook sources.
- **AI-Driven Diagnostics**: Automatic, real-time log analysis and incident diagnosis using LLMs.
- **Incident Management**: Track incidents with severity, status, and suggested fixes.
- **Multi-Tenant Org & Project Management**: Manage multiple organizations and projects securely with API keys.
- **Enterprise Integrations**: Integrate with GitHub (for automated issue creation), Slack (for alerts), and Jira.
- **Billing Portal**: Secure, metered Stripe billing integration.

## Quickstart

### Prerequisites
- Node.js (v20+ recommended)
- Supabase (for the database schema)
- Stripe Account (for billing)
- API keys for Gemini/Groq, GitHub, and Slack (if integrations are desired).

### Installation

1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```

2. Setup Environment Variables:
   Copy the example environment file:
   ```bash
   cp .env.example .env.local
   ```
   Fill in the necessary keys in `.env.local`. If you leave some out, the app will gracefully degrade to simulated modes.

3. Database Setup:
   Run the SQL script located in `supabase_schema.sql` against your Supabase project's SQL editor to set up the necessary tables and RLS policies.

4. Start the Development Server:
   ```bash
   npm run dev
   ```
   Navigate to `http://localhost:3000` to view the dashboard.

## Documentation Structure

For more detailed information on specific components of the PulsePilot AI platform, refer to the following documents:

- [ARCHITECTURE.md](ARCHITECTURE.md) - System design, tech stack, and folder structure.
- [API.md](API.md) - Internal and external REST API endpoint documentation.
- [INTEGRATIONS.md](INTEGRATIONS.md) - Guide for setting up third-party services and OAuth.
- [DIAGRAMS.md](DIAGRAMS.md) - Architectural diagrams and workflows.
