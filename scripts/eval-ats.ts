import { z } from "zod";
import { aiChat, flushLangfuse, parseJsonSafely } from "@/lib/ai";
import { analyzeAtsScore, AtsScoreResultSchema } from "@/lib/ai-tools";

interface SampleResume {
  id: string;
  label: string;
  tier: "strong" | "medium" | "weak";
  text: string;
}

const SAMPLE_RESUMES: SampleResume[] = [
  {
    id: "strong-ai-engineer",
    label: "Strong AI Engineer",
    tier: "strong",
    text: `JANE DOE | Senior AI & Backend Engineer
jane.doe@example.com | github.com/janedoe | San Francisco, CA

SUMMARY
Senior AI Engineer with 6+ years building production LLM pipelines, RAG systems, and distributed TypeScript/Python backends serving 2M+ monthly active users.

EXPERIENCE
Senior AI Engineer, Acme Cloud (2022 - Present)
- Architected a multi-provider LLM routing layer (OpenAI, Groq, Gemini) with semantic caching, reducing p95 inference latency by 42% (from 1.9s to 1.1s) and cutting token spend by $18K/month.
- Built an automated LLM-as-a-Judge evaluation pipeline across 1,200 golden test cases, catching 94% of prompt regressions prior to production deploy.
- Led migration of core PostgreSQL/Prisma search to hybrid pgvector + BM25 retrieval, improving top-5 recall from 71% to 91%.

Software Engineer, Beta Data Inc. (2019 - 2022)
- Developed high-throughput Next.js and Node.js microservices handling 12,000 req/min at 99.98% uptime.
- Implemented CI/CD quality gates and structured observability (OpenTelemetry + Langfuse), decreasing MTTR by 55%.

SKILLS
TypeScript, Python, Next.js, Node.js, PostgreSQL, Prisma, Langfuse, RAG, OpenAI SDK, Zod, Docker, AWS

EDUCATION
B.S. in Computer Science, University of California, Berkeley (2019)`,
  },
  {
    id: "formatting-heavy",
    label: "Formatting-Heavy Resume",
    tier: "medium",
    text: `============================================================
***   JOHN SMITH - FULL STACK DEVELOPER & TECH VISIONARY  ***
============================================================
| Phone: 555-0199 | Email: john@example.com |
------------------------------------------------------------
>>> OBJECTIVE <<<
Seeking a challenging role where I can leverage my synergy and passion for technology to drive innovation.

>>> EXPERIENCE <<<
[2021 - Present] Web Developer @ StartupXYZ
* Worked on frontend and backend features using React and Node.
* Collaborated with team members to deliver projects on time.
* Helped improve website performance and user experience.
* Participated in daily standups and sprint planning.

[2019 - 2021] Junior Developer @ AgencyABC
* Built websites for various clients using HTML, CSS, JavaScript.
* Fixed bugs and maintained existing codebases.

>>> SKILLS <<<
React | Node | JavaScript | HTML | CSS | Git | Agile | Communication | Teamwork`,
  },
  {
    id: "weak-generic",
    label: "Weak / Generic Resume",
    tier: "weak",
    text: `Alex Johnson
alex@email.com

Experience:
Worked at a tech company from 2022 to 2024.
Did coding and helped with some projects.
Used computers and software to complete tasks assigned by manager.

Education:
College degree in general studies.

Skills:
Microsoft Word, coding, hard worker, fast learner.`,
  },
];

const JudgeResultSchema = z.object({
  score: z.number().min(1).max(5),
  reason: z.string().min(1),
});

async function judgeRecommendations(
  resumeLabel: string,
  recommendations: string[],
): Promise<{ score: number; reason: string }> {
  const prompt = `You are an ATS evaluation judge. Rate how specific and actionable the following resume recommendations are on a 1-5 scale (1 = vague/generic, 5 = concrete, specific, and immediately actionable).
Return JSON only: {"score": 1-5, "reason": "one short sentence"}`;

  const userMsg = `Resume type: ${resumeLabel}\nRecommendations:\n${recommendations.map((r, i) => `${i + 1}. ${r}`).join("\n")}`;

  try {
    const raw = await aiChat(prompt, userMsg, {
      temperature: 0.1,
      maxTokens: 200,
      skipCache: true,
    });
    const parsed = parseJsonSafely<unknown>(raw);
    const validated = JudgeResultSchema.safeParse(parsed);
    if (validated.success) {
      return validated.data;
    }
    return { score: 0, reason: "Judge output failed schema validation" };
  } catch (err) {
    return {
      score: 0,
      reason: `Judge error: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}

interface EvalRow {
  id: string;
  label: string;
  passed: boolean;
  latencyMs: number;
  overall: number;
  keyword: number;
  format: number;
  impact: number;
  quant: number;
  judgeScore: number;
  error?: string;
}

async function main() {
  console.log("Running ATS Automated Eval Suite...\n");

  const rows: EvalRow[] = [];
  let hasDeterministicFailure = false;

  for (const sample of SAMPLE_RESUMES) {
    const startedAt = Date.now();
    try {
      const result = await analyzeAtsScore(sample.text);
      const latencyMs = Date.now() - startedAt;

      const schemaCheck = AtsScoreResultSchema.safeParse(result);
      const scoresInRange = [
        result.overallScore,
        result.keywordScore,
        result.formatScore,
        result.impactScore,
        result.quantificationScore,
      ].every((s) => s >= 0 && s <= 100);

      const nonEmptyArrays =
        result.details.length > 0 && result.recommendations.length > 0;

      const passed = schemaCheck.success && scoresInRange && nonEmptyArrays;
      if (!passed) {
        hasDeterministicFailure = true;
      }

      const judge = await judgeRecommendations(
        sample.label,
        result.recommendations,
      );

      rows.push({
        id: sample.id,
        label: sample.label,
        passed,
        latencyMs,
        overall: result.overallScore,
        keyword: result.keywordScore,
        format: result.formatScore,
        impact: result.impactScore,
        quant: result.quantificationScore,
        judgeScore: judge.score,
      });
    } catch (err) {
      const latencyMs = Date.now() - startedAt;
      hasDeterministicFailure = true;
      rows.push({
        id: sample.id,
        label: sample.label,
        passed: false,
        latencyMs,
        overall: -1,
        keyword: -1,
        format: -1,
        impact: -1,
        quant: -1,
        judgeScore: 0,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }

  // Relative ranking assertion: strong resume must score higher than weak resume
  const strongRow = rows.find((r) => r.id === "strong-ai-engineer");
  const weakRow = rows.find((r) => r.id === "weak-generic");
  const rankingPassed =
    strongRow !== undefined &&
    weakRow !== undefined &&
    strongRow.overall > weakRow.overall;

  if (!rankingPassed) {
    hasDeterministicFailure = true;
  }

  console.table(
    rows.map((r) => ({
      Resume: r.label,
      Status: r.passed ? "PASS" : "FAIL",
      "Latency (ms)": r.latencyMs,
      Overall: r.overall,
      Keyword: r.keyword,
      Format: r.format,
      Impact: r.impact,
      Quant: r.quant,
      "Judge (1-5)": r.judgeScore,
      ...(r.error ? { Error: r.error } : {}),
    })),
  );

  console.log(
    `\nRelative Ranking Check (Strong > Weak): ${rankingPassed ? "PASS" : "FAIL"} (${strongRow?.overall ?? "N/A"} vs ${weakRow?.overall ?? "N/A"})`,
  );

  await flushLangfuse();

  if (hasDeterministicFailure) {
    console.error("\nEval suite FAILED deterministic assertions.");
    process.exit(1);
  }

  console.log("\nEval suite PASSED all deterministic assertions.");
}

main().catch(async (err) => {
  console.error("Fatal eval error:", err);
  await flushLangfuse();
  process.exit(1);
});
