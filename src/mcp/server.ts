import { createServer, IncomingMessage, ServerResponse } from "node:http";
import { randomUUID } from "node:crypto";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { z } from "zod";

import { analyzeAtsScore } from "@/lib/ai-tools";
import { aiChat, parseJsonSafely } from "@/lib/ai";
import { extractProfileFromResume } from "@/lib/resume-parser";
import { prisma } from "@/lib/prisma";

const RoadmapPhaseSchema = z.object({
  focus: z.string(),
  skills: z.array(z.string()),
  projects: z.array(z.string()),
  milestones: z.array(z.string()),
});

const CareerRoadmapSchema = z.object({
  targetRole: z.string(),
  summary: z.string(),
  day30: RoadmapPhaseSchema,
  day60: RoadmapPhaseSchema,
  day90: RoadmapPhaseSchema,
});

type CareerRoadmap = z.infer<typeof CareerRoadmapSchema>;

function buildMcpServer(): McpServer {
  const server = new McpServer({
    name: "paniund-mcp-server",
    version: "1.0.0",
  });

  // 1. parse_resume
  server.tool(
    "parse_resume",
    "Parse raw resume text into structured sections (skills, experience, education, summary, contact info).",
    {
      resumeText: z
        .string()
        .min(10)
        .describe("Raw resume text or extracted file content"),
    },
    async ({ resumeText }) => {
      const parsed = await extractProfileFromResume(resumeText);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(parsed, null, 2),
          },
        ],
      };
    }
  );

  // 2. score_against_jd
  server.tool(
    "score_against_jd",
    "Score a resume against a job description (with optional pgvector RAG context for userId) and return validated ATS scores and recommendations.",
    {
      resumeText: z.string().min(10).describe("Candidate resume text"),
      jobDescription: z
        .string()
        .min(10)
        .optional()
        .describe("Target job description text"),
      userId: z
        .string()
        .optional()
        .describe("Optional userId for pgvector hybrid RAG context"),
    },
    async ({ resumeText, jobDescription, userId }) => {
      const combinedInput = jobDescription
        ? `${resumeText}\n\n---\nTARGET JOB DESCRIPTION:\n${jobDescription}`
        : resumeText;

      const score = await analyzeAtsScore(combinedInput, { userId });
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(score, null, 2),
          },
        ],
      };
    }
  );

  // 3. generate_career_roadmap
  server.tool(
    "generate_career_roadmap",
    "Generate a structured 30/60/90-day skill & project career roadmap for a target role, using the Phase 3 LangGraph agent service when configured.",
    {
      profile: z
        .union([z.record(z.unknown()), z.string()])
        .describe("Parsed candidate profile object or summary text"),
      targetRole: z.string().min(2).describe("Target job role"),
      userId: z
        .string()
        .optional()
        .describe("Optional userId for LangGraph workflow tracking"),
    },
    async ({ profile, targetRole, userId }) => {
      const profileText =
        typeof profile === "string" ? profile : JSON.stringify(profile);

      const agentServiceUrl = process.env.AGENT_SERVICE_URL?.trim();
      if (agentServiceUrl) {
        try {
          const headers: Record<string, string> = {
            "Content-Type": "application/json",
          };
          if (process.env.AGENT_SERVICE_SECRET) {
            headers["X-Agent-Secret"] = process.env.AGENT_SERVICE_SECRET;
          }

          const res = await fetch(
            `${agentServiceUrl.replace(/\/$/, "")}/api/v1/workflows/analyze`,
            {
              method: "POST",
              headers,
              body: JSON.stringify({
                user_id: userId || "mcp-client",
                resume_text: profileText,
                job_description: `Target Role: ${targetRole}`,
              }),
            }
          );

          if (res.ok && res.body) {
            const rawSse = await res.text();
            const lines = rawSse.split("\n");
            for (let i = lines.length - 1; i >= 0; i--) {
              if (lines[i].startsWith("data: ")) {
                const payload = parseJsonSafely<Record<string, unknown>>(
                  lines[i].slice(6),
                  {}
                );
                if (payload.roadmap) {
                  return {
                    content: [
                      {
                        type: "text",
                        text: JSON.stringify(
                          { source: "agent-service", roadmap: payload.roadmap },
                          null,
                          2
                        ),
                      },
                    ],
                  };
                }
              }
            }
          }
        } catch {
          // Fall back to local generation if agent-service is unreachable
        }
      }

      const systemPrompt = `You are a senior career strategist. Generate a practical 30/60/90-day career roadmap.
Return JSON only matching:
{
  "targetRole": "string",
  "summary": "2-sentence overview",
  "day30": { "focus": "string", "skills": ["..."], "projects": ["..."], "milestones": ["..."] },
  "day60": { "focus": "string", "skills": ["..."], "projects": ["..."], "milestones": ["..."] },
  "day90": { "focus": "string", "skills": ["..."], "projects": ["..."], "milestones": ["..."] }
}`;

      const raw = await aiChat(
        systemPrompt,
        `Target Role: ${targetRole}\n\nCandidate Profile:\n${profileText.slice(0, 4000)}`,
        { temperature: 0.3, maxTokens: 1500 }
      );

      const parsed = parseJsonSafely<CareerRoadmap>(raw);
      const validated = CareerRoadmapSchema.safeParse(parsed);
      const result = validated.success ? validated.data : parsed;

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ source: "local", roadmap: result }, null, 2),
          },
        ],
      };
    }
  );

  return server;
}

async function verifyBearerAuth(req: IncomingMessage): Promise<boolean> {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return false;
  }

  const token = authHeader.slice(7).trim();
  if (!token || token.length < 8) {
    return false;
  }

  const configuredKey = process.env.MCP_API_KEY?.trim();
  if (configuredKey && token === configuredKey) {
    return true;
  }

  try {
    const user = await prisma.user.findUnique({
      where: { apiToken: token },
      select: { id: true },
    });
    return Boolean(user);
  } catch {
    return false;
  }
}

function sendUnauthorized(res: ServerResponse) {
  res.writeHead(401, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "Unauthorized: valid Bearer token required" }));
}

async function startHttpServer(port: number) {
  const sseTransports = new Map<string, SSEServerTransport>();

  const httpServer = createServer(async (req, res) => {
    const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);

    if (url.pathname === "/health") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ status: "ok", service: "paniund-mcp-server" }));
      return;
    }

    const authorized = await verifyBearerAuth(req);
    if (!authorized) {
      sendUnauthorized(res);
      return;
    }

    if (url.pathname === "/mcp") {
      const server = buildMcpServer();
      const transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: () => randomUUID(),
      });
      await server.connect(transport);
      await transport.handleRequest(req, res);
      return;
    }

    if (url.pathname === "/sse" && req.method === "GET") {
      const server = buildMcpServer();
      const transport = new SSEServerTransport("/messages", res);
      sseTransports.set(transport.sessionId, transport);
      res.on("close", () => {
        sseTransports.delete(transport.sessionId);
      });
      await server.connect(transport);
      return;
    }

    if (url.pathname === "/messages" && req.method === "POST") {
      const sessionId = url.searchParams.get("sessionId") || "";
      const transport = sseTransports.get(sessionId);
      if (!transport) {
        res.writeHead(404, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Unknown SSE sessionId" }));
        return;
      }
      await transport.handlePostMessage(req, res);
      return;
    }

    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Not found" }));
  });

  httpServer.listen(port, () => {
    console.error(`paniund MCP HTTP/SSE server listening on http://localhost:${port}`);
  });
}

async function main() {
  const useHttp =
    process.argv.includes("--http") || process.env.MCP_TRANSPORT === "http";

  if (useHttp) {
    const port = Number(process.env.MCP_PORT || 3100);
    await startHttpServer(port);
  } else {
    const server = buildMcpServer();
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("paniund MCP stdio server running");
  }
}

main().catch((err) => {
  console.error("Fatal MCP server error:", err);
  process.exit(1);
});
