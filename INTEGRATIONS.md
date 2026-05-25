# Integrations Guide

PulsePilot AI supports a variety of third-party integrations to fit seamlessly into your existing incident response and engineering workflows.

## Alerting Channels

### Slack
You can configure PulsePilot to send incident alerts directly to your Slack channels.
1. **Webhook Setup:** The simplest method is to use an Incoming Webhook. Provide the URL in `.env.local` as `SLACK_ALERTS_WEBHOOK_URL`.
2. **OAuth Setup:** For dynamic channel selection, set up a Slack App and provide the `SLACK_CLIENT_ID` and `SLACK_CLIENT_SECRET`. Navigate to `/settings/integrations` in the dashboard to authorize the app.

### Email (Resend)
PulsePilot uses Resend for email notifications.
- Set `RESEND_API_KEY` and `SUPPORT_EMAIL_SENDER` in `.env.local`. 

## Ticketing and Issue Tracking

### GitHub
Automatically create GitHub issues when the AI detects a new incident.
- **Personal Access Token:** Set `GITHUB_PAT`, `GITHUB_REPO_OWNER`, and `GITHUB_REPO_NAME` for simple issue creation.
- **OAuth Flow:** Set `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` in `.env.local` to allow users to authenticate their own GitHub accounts via the dashboard.

### Jira
Create and track Jira tickets for detected incidents.
- Set `JIRA_CLIENT_ID` and `JIRA_CLIENT_SECRET` in `.env.local`.
- Authenticate via the settings panel to link PulsePilot to your Atlassian workspace.

## Telemetry Sources

### Datadog
To ingest logs from Datadog:
1. In Datadog, go to Integrations -> Webhooks.
2. Create a new webhook pointing to `https://<your-pulsepilot-domain>/api/ingest/datadog`.
3. Ensure you pass your PulsePilot Project API key in the headers.

### Sentry
To ingest error reports from Sentry:
1. In Sentry, go to your Project Settings -> Webhooks.
2. Add your PulsePilot endpoint: `https://<your-pulsepilot-domain>/api/ingest/sentry`.
