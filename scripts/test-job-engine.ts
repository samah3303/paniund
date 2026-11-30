/**
 * Test Suite: AI Job Fetch and Matching Engine
 *
 * Tests:
 * 1. Zero-key public feed fallback returns real, non-empty jobs with valid URLs.
 * 2. Normalization and deduplication work as expected.
 * 3. Semantic ATS matcher computes matchScore and skill gaps correctly.
 *
 * Run after engineers have completed their work on:
 * - src/lib/job-providers.ts (feed_engineer)
 * - src/lib/job-matcher.ts (matcher_engineer)
 * - src/components/jobs/AiJobSearchModal.tsx (ui_engineer)
 */

// Polyfill fetch for Node environment if needed
// (Next.js projects on Node 18+ include global fetch)

async function runTests() {
  console.log("🚀 Starting AI Job Engine Verification Suite...\n");
  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string, detail?: string) {
    if (condition) {
      console.log(`  ✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${testName}${detail ? ` — ${detail}` : ""}`);
      failed++;
    }
  }

  // ─── 1. Public Feed Fallback ────────────────────────────────────────────────
  console.log("--- 1. Zero-Key Public Feed Fallback ---");

  // Dynamically import so we get the latest compiled version; also avoids
  // top-level import errors if the file doesn't exist yet.
  type FetchPublicFeedsType = (role: string, location: string, opts?: { limit?: number }) => Promise<unknown[]>;
  type HarvestRealJobsType = (query: { role: string; location: string; limit?: number }) => Promise<unknown[]>;

  let fetchFromPublicFeeds: FetchPublicFeedsType | undefined;
  let harvestRealJobs: HarvestRealJobsType | undefined;

  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const providers = require("../src/lib/job-providers") as {
      fetchFromPublicFeeds: FetchPublicFeedsType;
      harvestRealJobs: HarvestRealJobsType;
    };
    fetchFromPublicFeeds = providers.fetchFromPublicFeeds;
    harvestRealJobs = providers.harvestRealJobs;
    assert(typeof fetchFromPublicFeeds === "function", "job-providers.ts exports fetchFromPublicFeeds");
    assert(typeof harvestRealJobs === "function", "job-providers.ts exports harvestRealJobs");
  } catch (err) {
    assert(false, "job-providers.ts can be imported", String(err));
    console.error("  ⚠  Skipping downstream public-feed tests (import failed)\n");
  }

  const _fetchFromPublicFeeds = fetchFromPublicFeeds;
  if (_fetchFromPublicFeeds) {
    try {
      // Strip RAPIDAPI_KEY so we force the public-feed code path
      const originalKey = process.env.RAPIDAPI_KEY;
      delete process.env.RAPIDAPI_KEY;

      console.log("  Fetching public feed jobs (no API key) — may take a few seconds...");
      const publicJobs = await _fetchFromPublicFeeds("Software Engineer", "Remote", { limit: 5 });

      // Restore key
      if (originalKey !== undefined) process.env.RAPIDAPI_KEY = originalKey;

      assert(Array.isArray(publicJobs), "fetchFromPublicFeeds returns an array");
      assert(publicJobs.length > 0, "Public feed returns at least one job", `got ${publicJobs.length}`);

      if (publicJobs.length > 0) {
        const sample = publicJobs[0] as Record<string, unknown>;

        // Required fields
        assert(typeof sample.title === "string" && (sample.title as string).length > 0, "Job has non-empty title", String(sample.title));
        assert(typeof sample.company === "string" && (sample.company as string).length > 0, "Job has non-empty company", String(sample.company));

        // URL validity check
        const url = String(sample.sourceUrl || sample.url || "");
        let urlValid = false;
        try {
          const parsed = new URL(url);
          urlValid = parsed.protocol === "https:" || parsed.protocol === "http:";
        } catch {
          urlValid = false;
        }
        assert(urlValid, "Job has a valid sourceUrl", url);
      }
    } catch (err) {
      assert(false, "fetchFromPublicFeeds completes without throwing", String(err));
    }
  }

  // ─── 2. Normalization & Deduplication ───────────────────────────────────────
  console.log("\n--- 2. Normalization and Deduplication ---");

  const _harvestRealJobs = harvestRealJobs;
  if (_harvestRealJobs) {
    try {
      const originalKey = process.env.RAPIDAPI_KEY;
      delete process.env.RAPIDAPI_KEY;

      const jobs1 = await _harvestRealJobs({ role: "Frontend Developer", location: "Remote", limit: 10 });

      if (originalKey !== undefined) process.env.RAPIDAPI_KEY = originalKey;

      assert(Array.isArray(jobs1), "harvestRealJobs returns an array");

      if (jobs1.length > 0) {
        // All jobs must have title and company (normalized)
        const allHaveTitle = (jobs1 as Record<string, unknown>[]).every(
          (j) => typeof j.title === "string" && (j.title as string).trim().length > 0
        );
        assert(allHaveTitle, "All harvested jobs have a non-empty normalized title");

        // Deduplication: no two jobs share the same title+company key
        const keys = new Set<string>();
        let hasDuplicates = false;
        for (const j of jobs1 as Record<string, unknown>[]) {
          const key = `${String(j.title).toLowerCase()}::${String(j.company).toLowerCase()}`;
          if (keys.has(key)) {
            hasDuplicates = true;
            break;
          }
          keys.add(key);
        }
        assert(!hasDuplicates, "harvestRealJobs output contains no duplicate title+company pairs");
      }
    } catch (err) {
      assert(false, "harvestRealJobs completes without throwing", String(err));
    }
  }

  // ─── 3. Semantic ATS Matcher ─────────────────────────────────────────────────
  console.log("\n--- 3. Semantic ATS Matcher ---");

  type FetchAiJobsType = (query: {
    role: string;
    location: string;
    skills?: string[];
    summary?: string | null;
  }) => Promise<unknown[]>;

  let fetchAiJobs: FetchAiJobsType | undefined;
  let MatchedJobItemKeys: string[] = [];

  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const matcher = require("../src/lib/job-matcher") as {
      fetchAiJobs: FetchAiJobsType;
    };
    fetchAiJobs = matcher.fetchAiJobs;
    assert(typeof fetchAiJobs === "function", "job-matcher.ts exports fetchAiJobs");
  } catch (err) {
    assert(false, "job-matcher.ts can be imported", String(err));
  }

  const _fetchAiJobs = fetchAiJobs;
  if (_fetchAiJobs) {
    try {
      console.log("  Running ATS matcher (uses public feed + LLM) — may take 10-20 seconds...");
      const matchedJobs = await _fetchAiJobs({
        role: "React Developer",
        location: "Remote",
        skills: ["React", "TypeScript", "Node.js", "REST APIs"],
        summary: "Experienced frontend developer with 4 years of React and TypeScript, building scalable web applications.",
      });

      assert(Array.isArray(matchedJobs), "fetchAiJobs returns an array");
      assert(matchedJobs.length > 0, "ATS matcher returns at least one matched job", `got ${matchedJobs.length}`);

      if (matchedJobs.length > 0) {
        const job = matchedJobs[0] as Record<string, unknown>;

        // matchScore: 0-100
        const score = job.matchScore as number;
        assert(
          typeof score === "number" && score >= 0 && score <= 100,
          `matchScore is a number between 0-100 (got ${score})`
        );

        // matchedSkills: array of strings
        assert(
          Array.isArray(job.matchedSkills),
          "Job has matchedSkills array",
          JSON.stringify(job.matchedSkills)
        );

        // missingSkills: array of strings
        assert(
          Array.isArray(job.missingSkills),
          "Job has missingSkills array",
          JSON.stringify(job.missingSkills)
        );

        // fitReason: optional string
        if (job.fitReason !== undefined) {
          assert(
            typeof job.fitReason === "string" && (job.fitReason as string).length > 0,
            "fitReason is a non-empty string when present"
          );
        }

        // Spot-check: matchedSkills should contain at least one skill from our input
        const knownSkills = ["react", "typescript", "node.js", "rest", "apis"];
        const matchedLower = ((job.matchedSkills as string[]) || []).map((s) => s.toLowerCase());
        const hasKnownSkill = knownSkills.some((s) => matchedLower.some((m) => m.includes(s)));
        assert(hasKnownSkill || matchedLower.length === 0, "matchedSkills overlap with candidate skills (or is empty)");

        // Record keys we saw for reference
        MatchedJobItemKeys = Object.keys(job);
      }
    } catch (err) {
      assert(false, "fetchAiJobs (ATS matcher) completes without throwing", String(err));
    }
  }

  // ─── 4. MatchedJobItem Interface Fields ──────────────────────────────────────
  console.log("\n--- 4. MatchedJobItem Interface Completeness ---");
  if (MatchedJobItemKeys.length > 0) {
    const required = ["title", "company", "location", "matchScore", "sourceUrl", "matchedSkills", "missingSkills"];
    for (const field of required) {
      assert(MatchedJobItemKeys.includes(field), `MatchedJobItem includes required field: ${field}`);
    }
  } else {
    console.log("  ⚠  Skipping (no job result to introspect)");
  }

  // ─── Summary ─────────────────────────────────────────────────────────────────
  console.log(`\n========================================`);
  console.log(`Summary: ${passed} Passed, ${failed} Failed`);
  console.log(`========================================\n`);

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error("Test runner encountered error:", err);
  process.exit(1);
});
