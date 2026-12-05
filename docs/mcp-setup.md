# paniund.com MCP Server Setup

The `paniund.com` Model Context Protocol (MCP) server exposes three domain tools:
- `parse_resume`: Extracts structured sections (`skills`, `experience`, `education`, `summary`) from raw resume text.
- `score_against_jd`: Scores a resume against a job description (with optional `userId` for `pgvector` RAG context).
- `generate_career_roadmap`: Generates a 30/60/90-day skill & project roadmap (uses `AGENT_SERVICE_URL` LangGraph workflow when configured, with local fallback).

## 1. Local Clients (Claude Desktop / Cursor) — `stdio`

Add the following to your `claude_desktop_config.json` or `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "paniund": {
      "command": "npx",
      "args": ["tsx", "src/mcp/server.ts"],
      "cwd": "C:/path/to/ats-resume-optimizer",
      "env": {
        "DATABASE_URL": "postgresql://user:password@localhost:5432/paniund?sslmode=require",
        "DEEPSEEK_API_KEY": "your-deepseek-api-key"
      }
    }
  }
}
```

## 2. Remote Clients — Streamable HTTP / SSE

Start the HTTP/SSE server:

```bash
npm run mcp:http
```

Endpoints (protected by `Authorization: Bearer <MCP_API_KEY or User.apiToken>`):
- Streamable HTTP: `http://localhost:3100/mcp`
- Legacy SSE: `http://localhost:3100/sse`
- Health check: `http://localhost:3100/health`

## 3. Inspecting Locally

```bash
npx @modelcontextprotocol/inspector npx tsx src/mcp/server.ts
```
