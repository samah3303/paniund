from __future__ import annotations

import json
import logging
import uuid
from contextlib import nullcontext
from typing import AsyncGenerator

from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from app.config import get_settings
from app.graph import build_workflow_graph, create_checkpointer_context

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("agent-service")

settings = get_settings()

app = FastAPI(
    title="paniund.com Agent Service",
    version="0.1.0",
    description="LangGraph + PostgreSQL Checkpointer workflow service for ATS analysis & career roadmap.",
)

origins = [o.strip() for o in settings.allowed_origin.split(",") if o.strip()] or ["*"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def verify_agent_secret(x_agent_secret: str | None = Header(default=None, alias="X-Agent-Secret")) -> None:
    if not settings.agent_service_secret:
        return
    if x_agent_secret != settings.agent_service_secret:
        raise HTTPException(status_code=401, detail="Invalid or missing X-Agent-Secret")


class AnalyzeWorkflowRequest(BaseModel):
    user_id: str = Field(..., min_length=1)
    resume_text: str = Field(..., min_length=10)
    job_description: str = Field(default="")
    thread_id: str | None = Field(default=None)


def _sse_event(event: str, data: dict) -> str:
    return f"event: {event}\ndata: {json.dumps(data)}\n\n"


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok", "service": "paniund-agent-service"}


@app.post("/api/v1/workflows/analyze", dependencies=[Depends(verify_agent_secret)])
async def run_analyze_workflow(payload: AnalyzeWorkflowRequest) -> StreamingResponse:
    thread_id = payload.thread_id or f"ats-{payload.user_id}-{uuid.uuid4().hex[:12]}"

    async def event_stream() -> AsyncGenerator[str, None]:
        initial_state = {
            "thread_id": thread_id,
            "user_id": payload.user_id,
            "resume_text": payload.resume_text,
            "job_description": payload.job_description,
            "parsed_sections": {},
            "skills": [],
            "rag_context": [],
            "overall_score": 0,
            "keyword_score": 0,
            "format_score": 0,
            "impact_score": 0,
            "quantification_score": 0,
            "details": {},
            "recommendations": [],
            "critique_notes": "",
            "confidence": 0.0,
            "iteration": 0,
            "roadmap": {},
        }
        config = {"configurable": {"thread_id": thread_id}}

        checkpointer_ctx = create_checkpointer_context()
        ctx_manager = checkpointer_ctx if checkpointer_ctx is not None else nullcontext(None)

        try:
            with ctx_manager as checkpointer:
                if checkpointer is not None and hasattr(checkpointer, "setup"):
                    checkpointer.setup()

                graph = build_workflow_graph(checkpointer=checkpointer)
                yield _sse_event(
                    "node_started",
                    {"node": "parse_resume", "thread_id": thread_id, "message": "Parsing resume sections & skills..."},
                )

                final_state: dict = dict(initial_state)
                for chunk in graph.stream(initial_state, config=config, stream_mode="updates"):
                    for node_name, node_output in chunk.items():
                        if isinstance(node_output, dict):
                            final_state.update(node_output)
                        yield _sse_event(
                            "node_completed",
                            {
                                "node": node_name,
                                "thread_id": thread_id,
                                "iteration": final_state.get("iteration", 0),
                            },
                        )

                        next_map = {
                            "parse_resume": ("score_against_jd", "Scoring resume against ATS & JD criteria..."),
                            "score_against_jd": ("critique_and_refine", "Critiquing feedback quality & confidence..."),
                            "critique_and_refine": (
                                "score_against_jd" if final_state.get("critique_notes") else "generate_roadmap",
                                "Refining recommendations..."
                                if final_state.get("critique_notes")
                                else "Generating 30/60/90-day career roadmap...",
                            ),
                        }
                        if node_name in next_map:
                            next_node, msg = next_map[node_name]
                            yield _sse_event(
                                "node_started",
                                {"node": next_node, "thread_id": thread_id, "message": msg},
                            )

                yield _sse_event(
                    "final_result",
                    {
                        "thread_id": thread_id,
                        "overallScore": final_state.get("overall_score", 0),
                        "keywordScore": final_state.get("keyword_score", 0),
                        "formatScore": final_state.get("format_score", 0),
                        "impactScore": final_state.get("impact_score", 0),
                        "quantificationScore": final_state.get("quantification_score", 0),
                        "details": final_state.get("details", {}),
                        "recommendations": final_state.get("recommendations", []),
                        "skills": final_state.get("skills", []),
                        "roadmap": final_state.get("roadmap", {}),
                    },
                )
        except Exception as exc:
            logger.exception("Workflow execution failed for thread_id=%s", thread_id)
            yield _sse_event("error", {"thread_id": thread_id, "message": str(exc)})

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
