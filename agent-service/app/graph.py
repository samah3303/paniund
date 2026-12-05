from __future__ import annotations

import json
import logging
from typing import Any, Literal, TypedDict

from langgraph.checkpoint.memory import MemorySaver
from langgraph.graph import END, START, StateGraph
from openai import OpenAI

try:
    from langfuse import Langfuse
except ImportError:  # pragma: no cover
    Langfuse = None  # type: ignore[assignment]

from app.config import get_settings

logger = logging.getLogger("agent-service.graph")

_langfuse_client: Any = None
_langfuse_initialized = False


def _get_langfuse() -> Any:
    global _langfuse_client, _langfuse_initialized
    if _langfuse_initialized:
        return _langfuse_client
    _langfuse_initialized = True
    settings = get_settings()
    if Langfuse and settings.langfuse_public_key and settings.langfuse_secret_key:
        _langfuse_client = Langfuse(
            public_key=settings.langfuse_public_key,
            secret_key=settings.langfuse_secret_key,
            host=settings.langfuse_base_url,
        )
    return _langfuse_client


class ResumeAnalysisState(TypedDict):
    thread_id: str
    user_id: str
    resume_text: str
    job_description: str
    parsed_sections: dict[str, Any]
    skills: list[str]
    rag_context: list[str]
    overall_score: int
    keyword_score: int
    format_score: int
    impact_score: int
    quantification_score: int
    details: dict[str, Any]
    recommendations: list[str]
    critique_notes: str
    confidence: float
    iteration: int
    roadmap: dict[str, Any]


def _get_llm_client() -> OpenAI | None:
    settings = get_settings()
    if settings.deepseek_api_key:
        return OpenAI(
            api_key=settings.deepseek_api_key,
            base_url=settings.deepseek_base_url,
            timeout=45.0,
        )
    if settings.openai_api_key:
        return OpenAI(api_key=settings.openai_api_key, timeout=45.0)
    return None


def _call_llm_json(
    system_prompt: str,
    user_prompt: str,
    step_name: str = "langgraph-llm-json",
    user_id: str | None = None,
    thread_id: str | None = None,
) -> dict[str, Any] | None:
    client = _get_llm_client()
    if client is None:
        return None
    settings = get_settings()
    model = settings.llm_model if settings.deepseek_api_key else "gpt-4o-mini"

    lf = _get_langfuse()

    try:
        if lf:
            with lf.start_as_current_observation(
                as_type="generation",
                name=step_name,
                model=model,
                input={"system": system_prompt, "user": user_prompt[:2000]},
                model_parameters={"temperature": 0.3},
                metadata={"user_id": user_id, "thread_id": thread_id},
            ) as generation:
                response = client.chat.completions.create(
                    model=model,
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt},
                    ],
                    response_format={"type": "json_object"},
                    temperature=0.3,
                )
                content = response.choices[0].message.content or "{}"
                parsed = json.loads(content)
                usage = getattr(response, "usage", None)
                generation.update(
                    output=parsed,
                    usage_details=(
                        {
                            "input": getattr(usage, "prompt_tokens", 0) or 0,
                            "output": getattr(usage, "completion_tokens", 0) or 0,
                            "total": getattr(usage, "total_tokens", 0) or 0,
                        }
                        if usage
                        else None
                    ),
                )
            lf.flush()
            return parsed

        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            response_format={"type": "json_object"},
            temperature=0.3,
        )
        content = response.choices[0].message.content or "{}"
        return json.loads(content)
    except Exception as exc:
        if lf:
            lf.flush()
        logger.warning("LLM call failed, falling back to heuristic: %s", exc)
        return None


def parse_resume(state: ResumeAnalysisState) -> dict[str, Any]:
    """Extract structured sections & skills from the raw resume text."""
    resume_text = state["resume_text"]
    llm_result = _call_llm_json(
        "You are an expert ATS resume parser. Return JSON with keys: "
        "'sections' (object with summary, experience, education, projects) and "
        "'skills' (array of strings).",
        f"Parse the following resume:\n\n{resume_text[:8000]}",
    )

    if llm_result and isinstance(llm_result.get("skills"), list):
        return {
            "parsed_sections": llm_result.get("sections", {}),
            "skills": [str(s) for s in llm_result["skills"][:40]],
        }

    # Deterministic fallback when LLM key is absent
    lines = [line.strip() for line in resume_text.splitlines() if line.strip()]
    common_skills = [
        "Python", "TypeScript", "JavaScript", "React", "Next.js", "FastAPI",
        "PostgreSQL", "Docker", "AWS", "SQL", "Git", "Node.js", "LangGraph",
    ]
    lower_text = resume_text.lower()
    detected_skills = [s for s in common_skills if s.lower() in lower_text]
    return {
        "parsed_sections": {
            "summary": lines[0] if lines else "",
            "line_count": len(lines),
            "char_count": len(resume_text),
        },
        "skills": detected_skills or ["Communication", "Problem Solving"],
    }


def _fetch_rag_context(user_id: str, job_description: str) -> list[str]:
    """Optionally query Neon pgvector ResumeChunk table if available."""
    settings = get_settings()
    db_url = settings.get_checkpointer_db_url()
    if not db_url or not job_description.strip():
        return []
    try:
        import psycopg

        with psycopg.connect(db_url, connect_timeout=5) as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    SELECT content
                    FROM "ResumeChunk"
                    WHERE "userId" = %s
                    ORDER BY "createdAt" DESC
                    LIMIT 3
                    """,
                    (user_id,),
                )
                rows = cur.fetchall()
                return [str(r[0]) for r in rows if r and r[0]]
    except Exception as exc:
        logger.debug("Optional RAG context lookup skipped: %s", exc)
        return []


def score_against_jd(state: ResumeAnalysisState) -> dict[str, Any]:
    """Score resume against target JD (or general ATS rubric) + optional RAG context."""
    rag_context = _fetch_rag_context(state["user_id"], state.get("job_description", ""))
    jd_text = state.get("job_description", "").strip()
    skills = state.get("skills", [])
    iteration = state.get("iteration", 0)
    critique_notes = state.get("critique_notes", "")

    prompt = (
        f"Resume skills: {', '.join(skills)}\n"
        f"Resume text:\n{state['resume_text'][:6000]}\n\n"
        f"Target Job Description:\n{jd_text[:3000] if jd_text else 'General Software/Tech ATS Rubric'}\n\n"
    )
    if rag_context:
        prompt += f"Retrieved Resume Chunks:\n{chr(10).join(rag_context)}\n\n"
    if critique_notes:
        prompt += f"Previous Critique to Address (Iteration {iteration}):\n{critique_notes}\n"

    llm_result = _call_llm_json(
        "You are an expert ATS evaluator. Return JSON with integer scores (0-100): "
        "'overallScore', 'keywordScore', 'formatScore', 'impactScore', 'quantificationScore', "
        "'details' (object with strengths: string[], weaknesses: string[]), "
        "'recommendations' (array of 4-6 specific, actionable strings), and "
        "'confidence' (float 0.0-1.0).",
        prompt,
    )

    if llm_result and "overallScore" in llm_result:
        return {
            "rag_context": rag_context,
            "overall_score": int(llm_result.get("overallScore", 75)),
            "keyword_score": int(llm_result.get("keywordScore", 72)),
            "format_score": int(llm_result.get("formatScore", 80)),
            "impact_score": int(llm_result.get("impactScore", 70)),
            "quantification_score": int(llm_result.get("quantificationScore", 68)),
            "details": llm_result.get("details", {"strengths": [], "weaknesses": []}),
            "recommendations": [str(r) for r in llm_result.get("recommendations", [])],
            "confidence": float(llm_result.get("confidence", 0.85)),
        }

    # Deterministic fallback
    base_score = min(92, 65 + len(skills) * 3 + iteration * 4)
    return {
        "rag_context": rag_context,
        "overall_score": base_score,
        "keyword_score": min(95, base_score - 2),
        "format_score": 82,
        "impact_score": min(90, base_score - 4),
        "quantification_score": 70,
        "details": {
            "strengths": [f"Detected relevant skills: {', '.join(skills[:5])}"],
            "weaknesses": ["Add more quantified metrics (e.g., % latency reduction, revenue impact)."],
        },
        "recommendations": [
            "Quantify key achievements with concrete metrics (e.g., 'Reduced API p95 latency by 38%').",
            "Align top-third summary and skills section with the target job description keywords.",
            "Use strong action verbs at the start of every experience bullet.",
            "Highlight system design ownership and cross-functional delivery outcomes.",
        ],
        "confidence": 0.88 if iteration > 0 else 0.72,
    }


def critique_and_refine(state: ResumeAnalysisState) -> dict[str, Any]:
    """Check for weak/generic feedback or low confidence and decide whether to loop back."""
    iteration = state.get("iteration", 0) + 1
    recs = state.get("recommendations", [])
    confidence = state.get("confidence", 0.8)

    has_generic_recs = len(recs) < 3 or any(len(r.strip()) < 25 for r in recs)
    needs_refinement = (confidence < 0.75 or has_generic_recs) and iteration <= 2

    notes = ""
    if needs_refinement:
        notes = (
            "Recommendations were too brief or confidence was below 0.75. "
            "Provide concrete, role-specific bullet rewrites with measurable impact."
        )

    return {
        "iteration": iteration,
        "critique_notes": notes,
        "confidence": max(confidence, 0.85) if not needs_refinement else confidence,
    }


def _should_refine(state: ResumeAnalysisState) -> Literal["score_against_jd", "generate_roadmap"]:
    if state.get("critique_notes") and state.get("iteration", 0) <= 2:
        return "score_against_jd"
    return "generate_roadmap"


def generate_roadmap(state: ResumeAnalysisState) -> dict[str, Any]:
    """Produce a 30/60/90-day skill & project roadmap."""
    skills = state.get("skills", [])
    jd_text = state.get("job_description", "").strip()

    llm_result = _call_llm_json(
        "You are a senior career coach. Return JSON with keys 'day30', 'day60', 'day90', "
        "each containing 'focus' (string) and 'actions' (array of 3 concrete strings).",
        f"Current skills: {', '.join(skills)}\n"
        f"Target JD: {jd_text[:2000] if jd_text else 'Senior Full-Stack / AI Engineer'}\n"
        f"Weaknesses: {state.get('details', {}).get('weaknesses', [])}",
    )

    if llm_result and "day30" in llm_result:
        return {"roadmap": llm_result}

    return {
        "roadmap": {
            "day30": {
                "focus": "Resume & Core Gap Closure",
                "actions": [
                    "Rewrite top 5 experience bullets with quantified metrics.",
                    "Close primary keyword gaps identified in the ATS breakdown.",
                    "Publish 1 focused portfolio project demonstrating core stack depth.",
                ],
            },
            "day60": {
                "focus": "System Design & Production Proof",
                "actions": [
                    "Add observability, tests, and CI/CD to your flagship project.",
                    "Practice 2x/week system design and behavioral storytelling.",
                    "Target 10-15 tailored applications with role-specific resume variants.",
                ],
            },
            "day90": {
                "focus": "Interview Loop & Offer Optimization",
                "actions": [
                    "Run mock technical and architecture interviews.",
                    "Refine negotiation benchmarks and total-compensation targets.",
                    "Iterate on feedback from recruiter screens and hiring managers.",
                ],
            },
        }
    }


def build_workflow_graph(checkpointer: Any = None):
    builder = StateGraph(ResumeAnalysisState)
    builder.add_node("parse_resume", parse_resume)
    builder.add_node("score_against_jd", score_against_jd)
    builder.add_node("critique_and_refine", critique_and_refine)
    builder.add_node("generate_roadmap", generate_roadmap)

    builder.add_edge(START, "parse_resume")
    builder.add_edge("parse_resume", "score_against_jd")
    builder.add_edge("score_against_jd", "critique_and_refine")
    builder.add_conditional_edges(
        "critique_and_refine",
        _should_refine,
        {
            "score_against_jd": "score_against_jd",
            "generate_roadmap": "generate_roadmap",
        },
    )
    builder.add_edge("generate_roadmap", END)

    return builder.compile(checkpointer=checkpointer or MemorySaver())


def create_checkpointer_context():
    """
    Return a PostgresSaver context manager when DATABASE_URL is configured,
    otherwise fall back to an in-memory saver for local/offline testing.
    """
    settings = get_settings()
    db_url = settings.get_checkpointer_db_url()
    if db_url:
        try:
            from langgraph.checkpoint.postgres import PostgresSaver

            return PostgresSaver.from_conn_string(db_url)
        except Exception as exc:
            logger.warning("Failed to initialize PostgresSaver, using MemorySaver: %s", exc)
    return None
