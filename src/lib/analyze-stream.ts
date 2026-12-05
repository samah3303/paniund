export interface AnalyzeStreamProgress {
  event: "node_started" | "node_completed" | "final_result" | "error";
  node?: string;
  message?: string;
  data?: Record<string, unknown>;
}

/**
 * Run resume analysis via SSE stream (/api/resume/analyze-stream),
 * falling back to /api/resume/analyze if the agent service is unavailable (503).
 */
export async function runResumeAnalysisWithFallback(
  onProgress?: (progress: AnalyzeStreamProgress) => void
): Promise<Record<string, unknown>> {
  const streamRes = await fetch("/api/resume/analyze-stream", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });

  if (streamRes.status === 503) {
    // Graceful fallback to synchronous Next.js endpoint
    const fallbackRes = await fetch("/api/resume/analyze", { method: "POST" });
    if (!fallbackRes.ok) {
      const errJson = await fallbackRes.json().catch(() => ({}));
      throw new Error(
        typeof errJson?.error === "string" ? errJson.error : "Analysis failed"
      );
    }
    return (await fallbackRes.json()) as Record<string, unknown>;
  }

  if (!streamRes.ok || !streamRes.body) {
    const errJson = await streamRes.json().catch(() => ({}));
    throw new Error(
      typeof errJson?.error === "string" ? errJson.error : "Analysis stream failed"
    );
  }

  const reader = streamRes.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let finalResult: Record<string, unknown> = {};

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const chunks = buffer.split("\n\n");
    buffer = chunks.pop() ?? "";

    for (const chunk of chunks) {
      let eventName = "message";
      let dataLine = "";
      for (const line of chunk.split("\n")) {
        if (line.startsWith("event:")) {
          eventName = line.slice(6).trim();
        } else if (line.startsWith("data:")) {
          dataLine = line.slice(5).trim();
        }
      }
      if (!dataLine) continue;
      try {
        const parsed = JSON.parse(dataLine) as Record<string, unknown>;
        if (eventName === "error") {
          throw new Error(
            typeof parsed.message === "string"
              ? parsed.message
              : "Workflow error"
          );
        }
        if (eventName === "final_result") {
          finalResult = parsed;
        }
        onProgress?.({
          event: eventName as AnalyzeStreamProgress["event"],
          node: typeof parsed.node === "string" ? parsed.node : undefined,
          message:
            typeof parsed.message === "string" ? parsed.message : undefined,
          data: parsed,
        });
      } catch (err) {
        if (err instanceof SyntaxError) continue;
        throw err;
      }
    }
  }

  return finalResult;
}
