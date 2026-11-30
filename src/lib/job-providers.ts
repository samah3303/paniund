import { fetchWithRetry } from "@/lib/retry";
import { logger } from "@/lib/logger";

export interface RawHarvestedJob {
  id?: string;
  title: string;
  company: string;
  location: string;
  salary: string | null;
  jobType: string;
  description: string;
  requirements: string;
  sourceUrl: string;
  source: string;
  postedDate?: string;
  isRemote?: boolean;
}

export interface JSearchOptions {
  limit?: number;
  employmentTypes?: string[];
  datePosted?: "all" | "today" | "3days" | "week" | "month";
}

export interface PublicFeedsOptions {
  limit?: number;
}

export interface HarvestJobsQuery {
  role: string;
  location: string;
  limit?: number;
}

interface JSearchJobDto {
  job_id?: string;
  job_title?: string;
  employer_name?: string;
  job_apply_link?: string;
  job_google_link?: string;
  job_description?: string;
  job_city?: string | null;
  job_state?: string | null;
  job_country?: string | null;
  job_is_remote?: boolean;
  job_employment_type?: string | null;
  job_min_salary?: number | null;
  job_max_salary?: number | null;
  job_salary_currency?: string | null;
  job_salary_period?: string | null;
  job_posted_at_datetime_utc?: string | null;
  job_publisher?: string | null;
  job_highlights?: {
    Qualifications?: string[];
    Responsibilities?: string[];
    Benefits?: string[];
  };
}

interface RemotiveJobDto {
  id?: number | string;
  url?: string;
  title?: string;
  company_name?: string;
  category?: string;
  tags?: string[];
  job_type?: string;
  publication_date?: string;
  candidate_required_location?: string;
  salary?: string;
  description?: string;
}

interface ArbeitnowJobDto {
  slug?: string;
  title?: string;
  company_name?: string;
  description?: string;
  remote?: boolean;
  url?: string;
  tags?: string[];
  job_types?: string[];
  location?: string;
  created_at?: number | string;
}

/**
 * Strips HTML tags and unescapes common entities.
 */
function cleanHtmlText(html: string): string {
  if (!html) return "";
  return html
    .replace(/<br\s*[\/]?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<\/li>/gi, "\n")
    .replace(/<\/div>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&rsquo;/g, "'")
    .replace(/&lsquo;/g, "'")
    .replace(/&ldquo;/g, '"')
    .replace(/&rdquo;/g, '"')
    .replace(/&ndash;/g, "-")
    .replace(/&mdash;/g, "—")
    .replace(/&nbsp;/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n/g, "\n\n")
    .trim();
}

/**
 * Validates whether a string is a well-formed HTTP/HTTPS URL.
 */
function isValidHttpUrl(urlString: string | null | undefined): boolean {
  if (!urlString || typeof urlString !== "string") return false;
  try {
    const url = new URL(urlString.trim());
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Formats employment types into user-facing labels.
 */
function formatJobType(rawType: string | null | undefined): string {
  if (!rawType) return "Full-time";
  const normalized = rawType.toLowerCase().replace(/[-_]/g, " ").trim();
  if (normalized.includes("full")) return "Full-time";
  if (normalized.includes("part")) return "Part-time";
  if (normalized.includes("contract") || normalized.includes("freelance")) return "Contract";
  if (normalized.includes("intern")) return "Internship";
  return "Full-time";
}

/**
 * Extracts a concise list of requirements or key skills from text.
 */
function extractRequirementsFromText(text: string, tags?: string[]): string {
  if (tags && tags.length > 0) {
    const validTags = tags.filter(Boolean).slice(0, 8);
    if (validTags.length > 0) {
      return validTags.join(", ");
    }
  }

  const match = text.match(
    /(?:requirements|qualifications|what you bring|what we're looking for|skills)[:\s]+([\s\S]{50,600})/i
  );
  if (match && match[1]) {
    const lines = match[1]
      .split("\n")
      .map((l) => l.trim().replace(/^[-*•]\s*/, ""))
      .filter((l) => l.length > 5 && l.length < 180)
      .slice(0, 5);
    if (lines.length > 0) {
      return lines.join("\n");
    }
  }

  // Fallback: first 300 characters
  return text.slice(0, 300).trim();
}

/**
 * Deduplicates harvested jobs by URL and title+company.
 */
function deduplicateJobs(jobs: RawHarvestedJob[]): RawHarvestedJob[] {
  const seenUrls = new Set<string>();
  const seenKeys = new Set<string>();
  const deduped: RawHarvestedJob[] = [];

  for (const job of jobs) {
    if (!job.title || !job.company || !isValidHttpUrl(job.sourceUrl)) {
      continue;
    }

    const normUrl = job.sourceUrl.trim().toLowerCase();
    const normKey = `${job.title.trim().toLowerCase()}::${job.company.trim().toLowerCase()}`;

    if (seenUrls.has(normUrl) || seenKeys.has(normKey)) {
      continue;
    }

    seenUrls.add(normUrl);
    seenKeys.add(normKey);
    deduped.push(job);
  }

  return deduped;
}

/**
 * Fetches real jobs using RapidAPI JSearch (LinkedIn, Indeed, Glassdoor).
 */
export async function fetchFromJSearch(
  role: string,
  location: string,
  options?: JSearchOptions
): Promise<RawHarvestedJob[]> {
  const apiKey = process.env.RAPIDAPI_KEY;
  if (!apiKey) {
    logger.debug("RAPIDAPI_KEY is not configured; skipping JSearch harvesting");
    return [];
  }

  const limit = options?.limit || 10;
  const query = `${role} in ${location}`.trim();

  const url = new URL("https://jsearch.p.rapidapi.com/search");
  url.searchParams.set("query", query);
  url.searchParams.set("page", "1");
  url.searchParams.set("num_pages", "1");
  url.searchParams.set("date_posted", options?.datePosted || "all");

  if (options?.employmentTypes && options.employmentTypes.length > 0) {
    url.searchParams.set("employment_types", options.employmentTypes.join(","));
  }

  try {
    const response = await fetchWithRetry(
      url.toString(),
      {
        method: "GET",
        headers: {
          "X-RapidAPI-Key": apiKey,
          "X-RapidAPI-Host": "jsearch.p.rapidapi.com",
        },
      },
      {
        maxAttempts: 2,
        baseDelayMs: 600,
        timeoutMs: 10_000,
      }
    );

    if (!response.ok) {
      logger.warn("JSearch API responded with non-200 status", {
        status: response.status,
        statusText: response.statusText,
      });
      return [];
    }

    const payload = (await response.json()) as { data?: JSearchJobDto[] };
    const rawJobs = Array.isArray(payload.data) ? payload.data : [];

    const harvested: RawHarvestedJob[] = rawJobs
      .filter((j) => Boolean(j.job_title && j.employer_name))
      .map((j) => {
        const title = (j.job_title || "").trim();
        const company = (j.employer_name || "").trim();
        const applyLink = (j.job_apply_link || j.job_google_link || "").trim();

        const locParts = [j.job_city, j.job_state, j.job_country].filter(Boolean);
        let loc = locParts.length > 0 ? locParts.join(", ") : location || "Remote";
        if (j.job_is_remote && !loc.toLowerCase().includes("remote")) {
          loc = loc === "Remote" ? "Remote" : `${loc} (Remote)`;
        }

        let salary: string | null = null;
        if (j.job_min_salary && j.job_max_salary) {
          const curr = j.job_salary_currency || "$";
          const period = j.job_salary_period ? ` / ${j.job_salary_period.toLowerCase()}` : "";
          salary = `${curr}${j.job_min_salary.toLocaleString()} - ${curr}${j.job_max_salary.toLocaleString()}${period}`;
        } else if (j.job_min_salary || j.job_max_salary) {
          const val = j.job_min_salary || j.job_max_salary;
          const curr = j.job_salary_currency || "$";
          const period = j.job_salary_period ? ` / ${j.job_salary_period.toLowerCase()}` : "";
          salary = `${curr}${val!.toLocaleString()}${period}`;
        }

        const requirements =
          j.job_highlights?.Qualifications && j.job_highlights.Qualifications.length > 0
            ? j.job_highlights.Qualifications.slice(0, 5).join("\n")
            : extractRequirementsFromText(cleanHtmlText(j.job_description || ""));

        const source = (j.job_publisher || "jsearch").toLowerCase().trim();

        return {
          id: j.job_id,
          title,
          company,
          location: loc,
          salary,
          jobType: formatJobType(j.job_employment_type),
          description: cleanHtmlText(j.job_description || ""),
          requirements,
          sourceUrl: applyLink,
          source,
          postedDate: j.job_posted_at_datetime_utc || undefined,
          isRemote: Boolean(j.job_is_remote),
        };
      });

    return deduplicateJobs(harvested).slice(0, limit);
  } catch (err) {
    logger.warn("JSearch job harvest failed", {
      errorMessage: err instanceof Error ? err.message : String(err),
    });
    return [];
  }
}

/**
 * Fetches real jobs from Remotive public API.
 */
async function fetchRemotiveJobs(
  role: string,
  limit: number = 10
): Promise<RawHarvestedJob[]> {
  try {
    const searchUrl = `https://remotive.com/api/remote-jobs?search=${encodeURIComponent(role)}`;
    const response = await fetchWithRetry(
      searchUrl,
      { method: "GET" },
      { maxAttempts: 2, baseDelayMs: 500, timeoutMs: 8_000 }
    );

    if (!response.ok) {
      return [];
    }

    const data = (await response.json()) as { jobs?: RemotiveJobDto[] };
    const jobs = Array.isArray(data.jobs) ? data.jobs : [];

    return jobs.map((item) => {
      const cleanDesc = cleanHtmlText(item.description || "");
      return {
        id: item.id ? String(item.id) : undefined,
        title: (item.title || "").trim(),
        company: (item.company_name || "").trim(),
        location: item.candidate_required_location || "Remote",
        salary: item.salary?.trim() ? item.salary.trim() : null,
        jobType: formatJobType(item.job_type),
        description: cleanDesc,
        requirements: extractRequirementsFromText(cleanDesc, item.tags),
        sourceUrl: item.url || "",
        source: "remotive",
        postedDate: item.publication_date || undefined,
        isRemote: true,
      };
    });
  } catch (err) {
    logger.warn("Remotive feed fetch failed", {
      errorMessage: err instanceof Error ? err.message : String(err),
    });
    return [];
  }
}

/**
 * Fetches real jobs from Arbeitnow public job board API.
 */
async function fetchArbeitnowJobs(
  role: string,
  location: string,
  limit: number = 10
): Promise<RawHarvestedJob[]> {
  try {
    const url = "https://www.arbeitnow.com/api/job-board-api";
    const response = await fetchWithRetry(
      url,
      { method: "GET" },
      { maxAttempts: 2, baseDelayMs: 500, timeoutMs: 8_000 }
    );

    if (!response.ok) {
      return [];
    }

    const data = (await response.json()) as { data?: ArbeitnowJobDto[] };
    const jobs = Array.isArray(data.data) ? data.data : [];

    const roleTokens = role
      .toLowerCase()
      .split(/[\s,/-]+/)
      .filter((w) => w.length > 2);
    const locLower = (location || "").toLowerCase().trim();
    const isRemoteRequested = locLower.includes("remote") || !locLower;

    // Score jobs by relevance to role and location
    const scored = jobs.map((item) => {
      let score = 0;
      const titleLower = (item.title || "").toLowerCase();
      const descLower = (item.description || "").toLowerCase();
      const itemLocLower = (item.location || "").toLowerCase();

      // Check role match
      if (roleLowerExactMatch(titleLower, role.toLowerCase())) {
        score += 15;
      }
      for (const token of roleTokens) {
        if (titleLower.includes(token)) score += 5;
        if (descLower.includes(token)) score += 1;
      }

      // Check location match
      if (locLower && itemLocLower.includes(locLower)) {
        score += 8;
      }
      if (isRemoteRequested && item.remote) {
        score += 6;
      }

      return { item, score };
    });

    // Sort by score descending; if score matches, keep recent
    scored.sort((a, b) => b.score - a.score);

    const filtered = scored
      .filter((entry) => entry.score > 0)
      .map((entry) => entry.item);

    const candidates = filtered.length > 0 ? filtered : jobs.slice(0, limit);

    return candidates.map((item) => {
      const cleanDesc = cleanHtmlText(item.description || "");
      let loc = item.location || "Remote";
      if (item.remote && !loc.toLowerCase().includes("remote")) {
        loc = loc === "Remote" ? "Remote" : `${loc} (Remote)`;
      }

      let postedDate: string | undefined;
      if (typeof item.created_at === "number") {
        postedDate = new Date(item.created_at * 1000).toISOString();
      } else if (item.created_at) {
        postedDate = String(item.created_at);
      }

      return {
        id: item.slug,
        title: (item.title || "").trim(),
        company: (item.company_name || "").trim(),
        location: loc,
        salary: null,
        jobType: item.job_types?.[0] ? formatJobType(item.job_types[0]) : "Full-time",
        description: cleanDesc,
        requirements: extractRequirementsFromText(cleanDesc, item.tags),
        sourceUrl: item.url || "",
        source: "arbeitnow",
        postedDate,
        isRemote: Boolean(item.remote),
      };
    });
  } catch (err) {
    logger.warn("Arbeitnow feed fetch failed", {
      errorMessage: err instanceof Error ? err.message : String(err),
    });
    return [];
  }
}

function roleLowerExactMatch(titleLower: string, roleLower: string): boolean {
  return titleLower.includes(roleLower) || roleLower.includes(titleLower);
}

/**
 * Zero-API-key fallback using free public job endpoints like Arbeitnow and Remotive.
 */
export async function fetchFromPublicFeeds(
  role: string,
  location: string,
  options?: PublicFeedsOptions
): Promise<RawHarvestedJob[]> {
  const limit = options?.limit || 10;

  // Run both public sources concurrently
  const [remotiveResult, arbeitnowResult] = await Promise.allSettled([
    fetchRemotiveJobs(role, limit),
    fetchArbeitnowJobs(role, location, limit),
  ]);

  const remotiveJobs = remotiveResult.status === "fulfilled" ? remotiveResult.value : [];
  const arbeitnowJobs = arbeitnowResult.status === "fulfilled" ? arbeitnowResult.value : [];

  // Interleave/combine results from both providers
  const combined: RawHarvestedJob[] = [];
  const maxLen = Math.max(remotiveJobs.length, arbeitnowJobs.length);

  for (let i = 0; i < maxLen; i++) {
    if (i < remotiveJobs.length) combined.push(remotiveJobs[i]);
    if (i < arbeitnowJobs.length) combined.push(arbeitnowJobs[i]);
  }

  const deduped = deduplicateJobs(combined);
  return deduped.slice(0, limit);
}

/**
 * Master dispatcher: tries JSearch if RAPIDAPI_KEY is configured,
 * otherwise falls back gracefully to public feeds.
 * Guarantees normalized RawHarvestedJob[] with verified URLs and non-null titles/companies.
 */
export async function harvestRealJobs(query: HarvestJobsQuery): Promise<RawHarvestedJob[]> {
  const limit = query.limit || 10;
  const role = query.role?.trim() || "Software Engineer";
  const location = query.location?.trim() || "Remote";

  // 1. Try JSearch if RAPIDAPI_KEY is available
  if (process.env.RAPIDAPI_KEY) {
    try {
      logger.info("Harvesting jobs via RapidAPI JSearch", { role, location, limit });
      const jsearchJobs = await fetchFromJSearch(role, location, { limit });
      if (jsearchJobs.length > 0) {
        return jsearchJobs.slice(0, limit);
      }
      logger.info("JSearch returned 0 results, falling back to public job feeds");
    } catch (err) {
      logger.warn("JSearch harvesting encountered error, falling back to public feeds", {
        errorMessage: err instanceof Error ? err.message : String(err),
      });
    }
  }

  // 2. Fall back to free public feeds
  logger.info("Harvesting jobs via public feeds (Remotive, Arbeitnow)", { role, location, limit });
  const publicJobs = await fetchFromPublicFeeds(role, location, { limit });

  return publicJobs.slice(0, limit);
}
