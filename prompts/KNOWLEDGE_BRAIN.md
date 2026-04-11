# Knowledge Brain & YouTube Integration

## Overview

The Knowledge Brain is a personal, AI-curated Zettelkasten graph that grows as the learner consumes content. Every YouTube video watched, research paper read, or blog post saved becomes a semantic knowledge node connected to related concepts.

This feeds directly into the RecSys as the `concept_graph_density` and `content_diversity_score` features, making the learner's knowledge map a first-class input to predictions.

---

## Architecture

```
YouTube Video / Paper / Blog
        │
        ▼
Chrome Extension (capture trigger)
        │
        ▼
POST /api/knowledge/ingest
        │
    ┌───┴───────────────────┐
    │   Ingestion Pipeline  │
    │                       │
    │  1. Transcript/text   │
    │  2. Chunk (512 tokens)│
    │  3. Embed (Ada-002)   │
    │  4. Deduplicate       │
    │  5. Extract concepts  │
    │  6. Find backlinks    │
    └───┬───────────────────┘
        │
        ▼
  PostgreSQL + pgvector
  (knowledge_nodes table)
        │
        ▼
  D3 Force Graph (frontend)
```

---

## YouTube API Integration

```python
# backend/app/knowledge/youtube.py
from googleapiclient.discovery import build
from youtube_transcript_api import YouTubeTranscriptApi

class YouTubeClient:
    def __init__(self, api_key: str):
        self.youtube = build("youtube", "v3", developerKey=api_key)
    
    def get_video_metadata(self, video_id: str) -> VideoMetadata:
        response = self.youtube.videos().list(
            part="snippet,contentDetails,statistics",
            id=video_id
        ).execute()
        
        item = response["items"][0]
        return VideoMetadata(
            video_id=video_id,
            title=item["snippet"]["title"],
            channel=item["snippet"]["channelTitle"],
            description=item["snippet"]["description"],
            duration=parse_duration(item["contentDetails"]["duration"]),
            tags=item["snippet"].get("tags", []),
            category_id=item["snippet"]["categoryId"],
            published_at=item["snippet"]["publishedAt"],
        )
    
    def get_transcript(self, video_id: str) -> str:
        """Fetches auto-generated or manual transcript."""
        transcript_list = YouTubeTranscriptApi.get_transcript(video_id)
        return " ".join([t["text"] for t in transcript_list])
    
    def search_related(self, concept: str, max_results: int = 5) -> list[str]:
        """Find YouTube videos related to a concept (for recommendations)."""
        response = self.youtube.search().list(
            q=concept,
            type="video",
            part="id",
            maxResults=max_results,
            relevanceLanguage="en",
        ).execute()
        return [item["id"]["videoId"] for item in response["items"]]
```

---

## Knowledge Ingestion Pipeline

```python
# backend/app/knowledge/pipeline.py

class KnowledgeIngestionPipeline:
    """
    Processes any content source into knowledge nodes.
    Sources: YouTube video, research paper (PDF/arXiv), blog post (URL).
    """
    
    CHUNK_SIZE = 512      # tokens
    CHUNK_OVERLAP = 64
    SIMILARITY_THRESHOLD = 0.92  # deduplicate threshold
    
    async def ingest(
        self,
        source: KnowledgeSource,  # YoutubeSource | PaperSource | BlogSource
        learner_id: str,
    ) -> list[KnowledgeNode]:
        
        # 1. Extract text
        raw_text = await self.extract_text(source)
        
        # 2. Chunk into semantic units
        chunks = self.semantic_chunk(raw_text)
        
        # 3. Embed chunks
        embeddings = await self.embedder.embed_batch(chunks)
        
        # 4. Extract concepts per chunk (LLM, brief call)
        concepts = await self.extract_concepts(chunks)
        
        # 5. Deduplicate against existing nodes
        new_nodes = await self.deduplicate(learner_id, embeddings, chunks, concepts)
        
        # 6. Find backlinks (similarity to existing nodes)
        new_nodes = await self.find_backlinks(learner_id, new_nodes)
        
        # 7. Persist
        saved_nodes = await self.persist(learner_id, new_nodes, source)
        
        # 8. Update RecSys features
        await self.update_learner_features(learner_id)
        
        return saved_nodes
    
    def semantic_chunk(self, text: str) -> list[str]:
        """
        Sentence-boundary aware chunking.
        Uses tiktoken for token counting.
        Each chunk is a coherent concept unit, not a fixed window.
        """
        ...
    
    async def extract_concepts(self, chunks: list[str]) -> list[str]:
        """
        LLM extracts 1-3 concept labels per chunk.
        Prompt: "Name the single main concept in this passage in 3 words or less."
        Result cached in Redis.
        """
        ...
    
    async def find_backlinks(
        self, learner_id: str, new_nodes: list[KnowledgeNode]
    ) -> list[KnowledgeNode]:
        """
        For each new node, query pgvector for top-5 similar existing nodes.
        Bidirectional backlinks created if similarity > 0.75.
        """
        for node in new_nodes:
            similar = await db.fetchall("""
                SELECT id, concept, 1 - (embedding <=> $1) AS similarity
                FROM knowledge_nodes
                WHERE learner_id = $2
                  AND id != $3
                  AND 1 - (embedding <=> $1) > 0.75
                ORDER BY similarity DESC
                LIMIT 5
            """, node.embedding, learner_id, node.id)
            
            node.backlinks = [s.id for s in similar]
        return new_nodes
```

---

## Chrome Extension

```javascript
// extension/content.js — injected on YouTube pages

(function() {
    // Detect YouTube video page
    if (!window.location.pathname.startsWith('/watch')) return;
    
    const videoId = new URLSearchParams(window.location.search).get('v');
    
    // Track watch completion
    const video = document.querySelector('video');
    let maxWatched = 0;
    
    video?.addEventListener('timeupdate', () => {
        const pct = video.currentTime / video.duration;
        if (pct > maxWatched) maxWatched = pct;
    });
    
    // On tab close / navigation away
    window.addEventListener('beforeunload', async () => {
        if (maxWatched > 0.7) {  // only ingest if 70%+ watched
            const token = await chrome.storage.local.get('learnos_token');
            
            fetch('https://learnos.your-domain.com/api/knowledge/ingest', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token.learnos_token}`,
                },
                body: JSON.stringify({
                    source_type: 'youtube',
                    video_id: videoId,
                    watch_completion: maxWatched,
                }),
                keepalive: true,  // survives page unload
            });
        }
    });
})();
```

```json
// extension/manifest.json
{
  "manifest_version": 3,
  "name": "LearnOS Knowledge Capture",
  "version": "1.0.0",
  "description": "Capture YouTube videos and papers to your LearnOS knowledge brain",
  "permissions": ["storage", "activeTab"],
  "host_permissions": ["https://www.youtube.com/*", "https://learnos.your-domain.com/*"],
  "content_scripts": [{
    "matches": ["https://www.youtube.com/watch*"],
    "js": ["content.js"]
  }],
  "action": {
    "default_popup": "popup.html",
    "default_icon": { "32": "icon32.png" }
  }
}
```

---

## Research Paper Ingestion

```python
# Supports: arXiv URL, PDF upload, DOI

class PaperSource(KnowledgeSource):
    source_type = "paper"
    
    async def extract_text(self) -> str:
        if self.url.startswith("https://arxiv.org/abs/"):
            arxiv_id = self.url.split("/abs/")[1]
            # Fetch PDF from arxiv.org/pdf/{id}
            pdf_bytes = await self.fetch_pdf(f"https://arxiv.org/pdf/{arxiv_id}")
        else:
            pdf_bytes = self.uploaded_bytes
        
        # PyMuPDF for text extraction
        import fitz
        doc = fitz.open(stream=pdf_bytes, filetype="pdf")
        text = "\n".join([page.get_text() for page in doc])
        
        # Extract title, authors, abstract separately
        self.metadata = self.extract_paper_metadata(text)
        return text
```

---

## Zettelkasten Knowledge Graph (Frontend)

```tsx
// components/KnowledgeBrain.tsx — D3 force-directed graph

interface KnowledgeGraphProps {
  learnerId: string;
  onNodeClick: (node: KnowledgeNode) => void;
}

// Node visual encoding:
// Size:  mastery score (0.0–1.0) → radius 8–24px
// Color: domain (STEM=blue, Language=teal, Creative=amber, Social=coral)
// Opacity: recency (decays over 30 days, min 0.4)

// Edge visual encoding:
// Width: similarity score (0.75–1.0) → 0.5–2px
// Opacity: co-access frequency (how often learner follows this connection)

// Interactions:
// Click node  → side panel with sources (YouTube videos, papers)
// Hover node  → concept label tooltip + mastery score
// Double-click → expand to show chunk-level sub-nodes
// Ctrl+click  → pin node (stops physics for it)

// Force simulation params:
const simulation = d3.forceSimulation(nodes)
    .force("link", d3.forceLink(links).id(d => d.id).distance(d => 1 / d.similarity * 80))
    .force("charge", d3.forceManyBody().strength(-120))
    .force("center", d3.forceCenter(width / 2, height / 2))
    .force("collision", d3.forceCollide(d => d.radius + 4));
```

---

## Feature Updates from Knowledge Graph

After ingestion, RecSys features are recomputed:

```python
async def update_learner_features(learner_id: str):
    """
    Recomputes concept_graph_density and content_diversity_score
    from the knowledge graph state.
    """
    nodes = await db.fetchall(
        "SELECT domain, mastery, backlinks FROM knowledge_nodes WHERE learner_id = $1",
        learner_id
    )
    
    n = len(nodes)
    total_edges = sum(len(n.backlinks) for n in nodes)
    
    # Density = actual edges / possible edges
    concept_graph_density = total_edges / (n * (n - 1)) if n > 1 else 0.0
    
    # Diversity = normalized entropy over domain distribution
    domain_counts = Counter(n.domain for n in nodes)
    probs = [c / n for c in domain_counts.values()]
    content_diversity_score = -sum(p * log(p) for p in probs) / log(len(domain_counts) + 1)
    
    await db.execute("""
        UPDATE learner_features 
        SET concept_graph_density = $2, content_diversity_score = $3
        WHERE learner_id = $1
    """, learner_id, concept_graph_density, content_diversity_score)
```
