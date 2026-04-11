# Frontend Architecture — LearnOS

## Stack

| Layer | Technology | Rationale |
|---|---|---|
| Framework | Next.js 14 (App Router) | Server components, streaming, RSC |
| Styling | Tailwind CSS + shadcn/ui | Rapid, accessible component building |
| Animation | Framer Motion | XAI card transitions, SHAP bar animations |
| Data viz | D3.js + Recharts | Force graph (knowledge brain), SHAP waterfall charts |
| Graph viz | react-flow | Causal DAG rendering |
| State | Zustand | Lightweight global state (audience toggle, session) |
| Server state | TanStack Query | Prediction caching, stale-while-revalidate |
| Streaming | Vercel AI SDK useCompletion | LLM narration streaming |
| Real-time | native WebSocket hook | What-If live updates from Redis Streams |
| Auth | NextAuth.js | JWT, learner/instructor roles |
| Testing | Playwright (E2E) + Vitest | Component + integration tests |
| Docs | Nextra | SDK documentation site |

---

## Route Structure

```
/app
├── (auth)
│   ├── login/              → JWT login page
│   └── register/           → Learner/Instructor signup
│
├── (dashboard)
│   ├── layout.tsx          → Sidebar, audience toggle, notifications
│   ├── page.tsx            → Main prediction + XAI card
│   │
│   ├── whatif/
│   │   └── page.tsx        → What-If sandbox (side-by-side)
│   │
│   ├── timeline/
│   │   └── page.tsx        → Explanation consistency timeline
│   │
│   ├── compare/
│   │   └── page.tsx        → Multi-model comparison view
│   │
│   ├── knowledge-brain/
│   │   └── page.tsx        → Zettelkasten knowledge force graph
│   │
│   └── causal/
│       └── page.tsx        → Causal DAG view
│
├── instructor/
│   ├── cohort/             → Class-level risk dashboard
│   ├── learner/[id]/       → Individual deep-dive
│   └── drift/              → Feature drift monitoring
│
└── api/                    → Next.js API routes (proxy to FastAPI)
    ├── predict/route.ts
    ├── explain/route.ts
    └── whatif/route.ts
```

---

## Core Components

### 1. XAI Card (`/components/xai/XAICard.tsx`)

The central UI element. Displays the full prediction + explanation for one learner state.

```tsx
interface XAICardProps {
  prediction: PredictionOutput;
  explanation: MultiLayerExplanation;
  audience: "learner" | "instructor";
  onFeedback: (rating: number, correction?: string) => void;
}

// Sections rendered:
// 1. PredictionHeader      — risk score badge, confidence bar
// 2. NarrationSection      — streaming LLM narration (audience-aware)
// 3. SHAPWaterfall         — animated bar chart of feature contributions
// 4. ConceptRadar          — radar chart of concept-level scores
// 5. CounterfactualCards   — 3 minimal flip cards
// 6. ActionList            — prioritized prescriptions with impact badges
// 7. TrustScore            — fidelity / stability / completeness gauge
// 8. FeedbackWidget        — thumbs + correction text input
```

**Audience toggle** (`/components/AudienceToggle.tsx`):
```tsx
// Instantly switches ALL explanation views between learner/instructor mode
// Persisted in Zustand, no page reload
const useAudienceStore = create((set) => ({
  audience: "learner",
  toggle: () => set((s) => ({ audience: s.audience === "learner" ? "instructor" : "learner" })),
}));
```

---

### 2. SHAP Waterfall Chart (`/components/xai/SHAPWaterfall.tsx`)

```tsx
// D3-powered animated waterfall chart
// Each bar animates from base_value outward
// Color: coral = pushes risk UP, teal = pushes risk DOWN
// Hover: shows raw SHAP value + feature description tooltip
// Click: sendPrompt("Tell me more about [feature]") → AI explanation panel

interface SHAPWaterfallProps {
  shapValues: FeatureLevelExplanation;
  animated?: boolean;
  maxFeatures?: number; // default 8
}
```

---

### 3. What-If Sandbox (`/app/whatif/page.tsx`)

```tsx
// Side-by-side layout:
// LEFT: Original state (readonly)
// RIGHT: Modified state (interactive sliders/inputs)

// For each feature in LearnerFeatures:
// - Numeric: range slider with min/max from feature schema
// - Categorical: select dropdown
// - Boolean: toggle switch

// On any change:
// 1. Debounce 300ms
// 2. POST to /api/whatif with modified features
// 3. Actual model runs (NOT heuristic)
// 4. New SHAP computed
// 5. WebSocket push updates RIGHT panel in real-time
// 6. Delta badges show +/- change in each metric

interface WhatIfState {
  original: LearnerFeatures;
  modified: LearnerFeatures;
  originalPrediction: PredictionOutput;
  modifiedPrediction: PredictionOutput | null;
  isLoading: boolean;
}
```

---

### 4. Knowledge Brain (`/app/knowledge-brain/page.tsx`)

```tsx
// D3 force-directed graph of learner's personal knowledge
// Nodes: concepts (from topics mastered + YouTube videos + paper notes)
// Edges: semantic similarity (pgvector cosine similarity)
// Node size: mastery confidence
// Node color: concept domain (STEM / Language / Creative / etc.)
// Click node: expands to show sources (YouTube video, paper, note)

// YouTube API integration:
// When learner watches YouTube via LearnOS Chrome extension,
// transcript is chunked → embedded → stored as knowledge node
// Zettelkasten-style: each "atom" is a single concept with backlinks

interface KnowledgeNode {
  id: string;
  concept: string;
  domain: string;
  mastery: number;         // 0–1
  sources: KnowledgeSource[];
  backlinks: string[];     // other node IDs
  lastSeen: Date;
}
```

---

### 5. Causal DAG View (`/app/causal/page.tsx`)

```tsx
// react-flow powered DAG
// Nodes: learner features + outcomes
// Edges: causal (solid) vs correlational (dashed)
// Color: purple = causal edge, gray = correlational
// Computed by DoWhy on backend
// Tooltip on edge: "do(X=x) → E[Y] shift = +0.12"

interface CausalEdge {
  source: string;
  target: string;
  type: "causal" | "correlational";
  doCalculusEffect?: number;  // average treatment effect
  confidence: number;
}
```

---

### 6. Consistency Timeline (`/app/timeline/page.tsx`)

```tsx
// Recharts LineChart showing top-3 features over sessions
// Each feature is a colored line
// Consistency score shown as fill between sessions
// Red band = inconsistency flag (Jaccard < 0.4)
// Tooltip: "On [date], explanation shifted from [A,B,C] to [D,B,E]"
```

---

### 7. Multi-Model Comparison (`/app/compare/page.tsx`)

```tsx
// Three-column layout:
// Col 1: Model A (GBT) — prediction, top features, confidence
// Col 2: Model B (Logistic Regression) — same
// Col 3: Disagreement Panel
//   - Features where rank differs by > 2 positions → highlighted
//   - Prediction divergence badge
//   - "Why do they disagree?" → LLM narration of disagreement

interface ModelComparison {
  modelA: { name: string; prediction: PredictionOutput; explanation: FeatureLevelExplanation };
  modelB: { name: string; prediction: PredictionOutput; explanation: FeatureLevelExplanation };
  featureRankDivergence: { feature: string; rankA: number; rankB: number }[];
  predictionDelta: number;
}
```

---

## Streaming Narration Pattern

```tsx
// Uses Vercel AI SDK for token-by-token streaming
import { useCompletion } from "ai/react";

function NarrationSection({ explanationId, audience }) {
  const { completion, isLoading } = useCompletion({
    api: `/api/narrate?id=${explanationId}&audience=${audience}`,
    streamProtocol: "text",
  });

  return (
    <div className="narration-container">
      {isLoading && <TypingIndicator />}
      <AnimatePresence>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={audience === "learner" ? "text-motivational" : "text-technical"}
        >
          {completion}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
```

---

## Design System

### Color Semantics (XAI-specific)

```css
/* Risk levels */
--risk-low:    hsl(142, 76%, 36%);   /* green */
--risk-medium: hsl(38, 92%, 50%);    /* amber */
--risk-high:   hsl(0, 84%, 60%);     /* red */

/* SHAP contribution direction */
--shap-positive: hsl(16, 78%, 54%);  /* coral — pushes risk UP */
--shap-negative: hsl(168, 69%, 35%); /* teal — pushes risk DOWN */

/* Audience modes */
--learner-accent:    hsl(265, 89%, 66%); /* purple */
--instructor-accent: hsl(217, 91%, 50%); /* blue */

/* Trust score */
--trust-high:   var(--green);
--trust-medium: var(--amber);
--trust-low:    var(--red);
```

### Typography Scale

```css
/* XAI-specific type roles */
.text-prediction  { font-size: 2rem; font-weight: 700; }  /* "83% Risk" */
.text-motivational { font-size: 1rem; line-height: 1.7; font-style: italic; }
.text-technical    { font-size: 0.9rem; font-family: var(--font-mono); }
.text-feature-name { font-size: 0.85rem; font-weight: 600; letter-spacing: 0.02em; }
.text-impact-badge { font-size: 0.7rem; font-weight: 700; text-transform: uppercase; }
```

---

## Performance Targets

| Metric | Target |
|---|---|
| LCP (Largest Contentful Paint) | < 1.5s |
| Prediction card load | < 800ms |
| What-If response (debounced) | < 400ms |
| SHAP chart animation | 60fps |
| Knowledge brain graph render (500 nodes) | < 2s |
| Streaming narration first token | < 300ms |

---

## Accessibility

- Full keyboard navigation (Tab, Enter, Escape)
- ARIA live regions on streamed narration
- Screen reader labels on all SHAP bars ("Study consistency pushes dropout risk up by 0.23")
- High contrast mode: all semantic colors have 7:1 contrast ratio
- Reduced motion: all animations respect `prefers-reduced-motion`
- Role-based content: learner/instructor toggle is keyboard accessible
