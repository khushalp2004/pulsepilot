# API Documentation

PulsePilot AI provides several internal and external REST API endpoints to handle telemetry ingestion, AI diagnostics, and third-party integrations. These endpoints are located in the `src/app/api/` directory.

## Telemetry Ingestion APIs

These endpoints are used to ingest logs and metrics into the platform. You must provide a valid Project API Key in the headers or payload as required by each endpoint.

### `POST /api/telemetry`
**Description:** The primary endpoint for ingesting generic telemetry logs.
**Payload Requirements:** Requires a JSON object containing the timestamp, method, path, status code, response time, and service name.
**Usage:** Used by custom SDKs or generic webhooks to send data to PulsePilot.

### `POST /api/ingest/datadog`
**Description:** Webhook endpoint specifically formatted to receive and parse Datadog alerts and logs.
**Usage:** Configure this as a webhook destination in your Datadog dashboard.

### `POST /api/ingest/sentry`
**Description:** Webhook endpoint to receive Sentry error and performance data.
**Usage:** Configure this in your Sentry project settings under webhooks.

## AI Diagnostics APIs

These endpoints interact with the LangChain service to perform log analysis and generate insights.

### `GET /api/ai/diagnose/latest`
**Description:** Automatically fetches the most recent anomalous logs and triggers an AI diagnostic run to identify the root cause.
**Returns:** JSON containing the root cause analysis, severity, and a suggested fix.

### `POST /api/ai/diagnose`
**Description:** Triggers a diagnosis on a specific set of logs or incident ID provided in the payload.

### `POST /api/ai/chat`
**Description:** Chat endpoint that allows users to ask freeform questions about their logs or recent incidents. Provides context-aware answers based on recent telemetry.

### `GET /api/ai/suggestions`
**Description:** Proactively fetches automated suggestions for code or infrastructure changes based on recurring incidents.

## Alerting APIs

### `POST /api/alerts/send`
**Description:** Dispatches alerts to configured channels (e.g., Slack, Email via Resend) when a critical incident is detected.

## Authentication & Database

### `GET /api/auth/callback` & `/api/auth/authorize`
**Description:** Endpoints to handle user authentication flows and callbacks.

### `POST /api/db/migrate`
**Description:** Helper endpoint to trigger database migrations or schema updates (usually restricted to admin or development environments).
