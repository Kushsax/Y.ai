"""Knowledge Brain — YouTube graph management & Zettelkasten endpoints."""
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import Optional
import json
import os

from app.core.security import get_current_user

router = APIRouter()


class KnowledgeNode(BaseModel):
    id: str
    concept: str
    domain: str = "General"
    mastery: float = 0.5
    sources: list = []
    backlinks: list = []


class IngestRequest(BaseModel):
    source_type: str = "youtube"
    video_id: Optional[str] = None
    url: Optional[str] = None
    title: Optional[str] = None


GRAPH_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "..", "frontend", "public", "youtube_graph.json")


@router.get("/graph")
async def get_knowledge_graph(user: dict = Depends(get_current_user)):
    """Return the current knowledge graph for the frontend."""
    try:
        graph_path = os.path.abspath(GRAPH_PATH)
        if os.path.exists(graph_path):
            with open(graph_path, "r") as f:
                return json.load(f)
    except Exception:
        pass

    # Return empty graph structure
    return {
        "nodes": [],
        "links": [],
        "metadata": {"total_nodes": 0, "total_links": 0, "domains": []},
    }


@router.post("/ingest")
async def ingest_content(request: IngestRequest, user: dict = Depends(get_current_user)):
    """Ingest a YouTube video or other content into the knowledge graph."""
    return {
        "status": "queued",
        "source_type": request.source_type,
        "message": f"Content from {request.source_type} queued for ingestion pipeline",
    }


@router.get("/nodes")
async def list_nodes(
    domain: Optional[str] = None,
    limit: int = 50,
    user: dict = Depends(get_current_user),
):
    """List knowledge nodes, optionally filtered by domain."""
    try:
        graph_path = os.path.abspath(GRAPH_PATH)
        if os.path.exists(graph_path):
            with open(graph_path, "r") as f:
                graph = json.load(f)
            nodes = graph.get("nodes", [])
            if domain:
                nodes = [n for n in nodes if n.get("domain", "").lower() == domain.lower()]
            return {"nodes": nodes[:limit], "total": len(nodes)}
    except Exception:
        pass
    return {"nodes": [], "total": 0}


@router.get("/stats")
async def knowledge_stats(user: dict = Depends(get_current_user)):
    """Knowledge graph statistics."""
    try:
        graph_path = os.path.abspath(GRAPH_PATH)
        if os.path.exists(graph_path):
            with open(graph_path, "r") as f:
                graph = json.load(f)
            nodes = graph.get("nodes", [])
            domains = list(set(n.get("domain", "Unknown") for n in nodes))
            return {
                "total_nodes": len(nodes),
                "total_links": len(graph.get("links", [])),
                "domains": domains,
                "avg_mastery": round(sum(n.get("mastery", 0) for n in nodes) / max(len(nodes), 1), 3),
            }
    except Exception:
        pass
    return {"total_nodes": 0, "total_links": 0, "domains": [], "avg_mastery": 0}
