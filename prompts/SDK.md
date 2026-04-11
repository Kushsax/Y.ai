# LearnOS XAI SDK — Developer Toolkit

## Package: `learnos-xai`

A reusable, pip-installable Python SDK that wraps any sklearn-compatible model with a full explainability layer.

---

## Installation

```bash
pip install learnos-xai
```

---

## Repository Structure

```
packages/
├── learnos-xai/               # Python SDK (PyPI)
│   ├── src/
│   │   └── learnos_xai/
│   │       ├── __init__.py
│   │       ├── wrapper.py         # XAIWrapper — main entry point
│   │       ├── explainers/
│   │       │   ├── shap.py        # SHAPExplainer
│   │       │   ├── lime.py        # LIMEExplainer
│   │       │   └── integrated_gradients.py
│   │       ├── concepts/
│   │       │   ├── mapper.py      # Feature → concept aggregation
│   │       │   └── bottleneck.py  # ConceptBottleneckWrapper
│   │       ├── counterfactuals/
│   │       │   └── dice.py        # DiCECounterfactualEngine
│   │       ├── consistency/
│   │       │   └── tracker.py     # ConsistencyTracker
│   │       ├── actions/
│   │       │   └── prescriber.py  # ActionPrescriber
│   │       ├── trust/
│   │       │   └── score.py       # TrustScoreComputer
│   │       ├── narration/
│   │       │   └── narrator.py    # LLMNarrator (optional dependency)
│   │       └── schema.py          # All Pydantic schemas
│   ├── tests/
│   ├── pyproject.toml
│   └── README.md
│
└── docs/                      # Nextra documentation site
    ├── pages/
    │   ├── index.mdx          # Landing
    │   ├── quickstart.mdx
    │   ├── concepts.mdx
    │   ├── api-reference/
    │   │   ├── xai-wrapper.mdx
    │   │   ├── explainers.mdx
    │   │   ├── counterfactuals.mdx
    │   │   └── actions.mdx
    │   └── examples/
    │       ├── sklearn.mdx
    │       ├── pytorch.mdx
    │       └── edtech.mdx
    ├── theme.config.tsx
    └── package.json
```

---

## SDK Core: `XAIWrapper`

```python
from learnos_xai import XAIWrapper, ExplanationConfig, ConceptMap

# Define concept taxonomy (optional but recommended)
concept_map = ConceptMap({
    "Study Consistency": ["sessions_per_week", "streak_days", "session_duration"],
    "Performance":       ["quiz_score", "assignment_completion", "topics_mastered"],
    "Engagement":        ["video_completion", "note_taking", "peer_interaction"],
})

# Wrap ANY sklearn-compatible model
wrapper = XAIWrapper(
    model=your_trained_sklearn_model,
    feature_names=["sessions_per_week", "quiz_score", ...],
    concept_map=concept_map,
    background_data=X_train_sample,    # 100–500 rows for SHAP baseline
    config=ExplanationConfig(
        explainer="shap",              # "shap" | "lime" | "auto"
        n_counterfactuals=3,
        stability_n_perturbations=50,
        track_consistency=True,
    ),
)

# Single-call explanation
result = wrapper.explain(instance)

# Access layers
result.prediction_level     # PredictionLevelExplanation
result.feature_level        # FeatureLevelExplanation (SHAP)
result.concept_level        # ConceptLevelExplanation
result.counterfactuals      # list[Counterfactual]
result.actions              # list[Action] — derived from CFs
result.trust_score          # TrustScore
result.stability_score      # float
```

---

## SDK Interfaces

### `XAIWrapper`

```python
class XAIWrapper:
    """
    Main entry point. Wraps sklearn-compatible models with XAI.
    
    Supports:
    - scikit-learn classifiers/regressors
    - XGBoost, LightGBM, CatBoost
    - PyTorch (via custom predict_fn adapter)
    """
    
    def __init__(
        self,
        model: Any,                           # sklearn-compatible model
        feature_names: list[str],
        background_data: np.ndarray,
        concept_map: ConceptMap | None = None,
        immutable_features: list[str] = [],
        config: ExplanationConfig = ExplanationConfig(),
    ): ...
    
    def explain(
        self,
        instance: np.ndarray | pd.Series | dict,
        learner_id: str | None = None,        # for consistency tracking
    ) -> MultiLayerExplanation: ...
    
    def explain_batch(
        self, 
        instances: np.ndarray,
        n_jobs: int = -1,
    ) -> list[MultiLayerExplanation]: ...
    
    def whatif(
        self,
        original: np.ndarray,
        modified: np.ndarray,
    ) -> WhatIfComparison: ...
    
    def compute_trust_score(
        self,
        instance: np.ndarray,
    ) -> TrustScore: ...
    
    def track_consistency(
        self,
        learner_id: str,
        explanation: MultiLayerExplanation,
    ) -> ConsistencyReport: ...
    
    def serialize(self, path: str) -> None: ...   # save wrapper + model + explainer
    
    @classmethod
    def load(cls, path: str) -> "XAIWrapper": ... # load from disk
```

### `ExplanationConfig`

```python
@dataclass
class ExplanationConfig:
    explainer: Literal["shap", "lime", "auto"] = "auto"
    shap_n_background: int = 100
    lime_n_samples: int = 5000
    n_counterfactuals: int = 3
    counterfactual_method: Literal["random", "genetic", "kdtree"] = "random"
    stability_n_perturbations: int = 50
    stability_epsilon: float = 0.01
    track_consistency: bool = False
    consistency_backend: Literal["memory", "sqlite", "postgres"] = "memory"
    consistency_db_url: str | None = None
    trust_score_weights: dict = field(default_factory=lambda: {
        "fidelity": 0.45, "stability": 0.35, "completeness": 0.20
    })
```

---

## SDK Plugin: LLM Narration

```python
# Optional dependency: pip install learnos-xai[narration]
from learnos_xai.narration import LLMNarrator

narrator = LLMNarrator(
    api_key=os.getenv("ANTHROPIC_API_KEY"),
    audience="learner",  # or "instructor"
)

# Narration receives ONLY the explanation object, never raw features
narration = narrator.narrate(explanation=result)

# Streaming
async for token in narrator.stream(explanation=result):
    print(token, end="", flush=True)
```

---

## SDK Plugin: FastAPI Integration

```python
# pip install learnos-xai[fastapi]
from learnos_xai.integrations.fastapi import mount_xai_router

app = FastAPI()
wrapper = XAIWrapper(...)

# Mounts: /xai/predict, /xai/explain, /xai/whatif, /xai/health
mount_xai_router(app, wrapper, prefix="/xai", auth_token=os.getenv("XAI_TOKEN"))
```

---

## Nextra Documentation Site

### `theme.config.tsx`

```tsx
import { DocsThemeConfig } from "nextra-theme-docs";

const config: DocsThemeConfig = {
  logo: <span>🧠 LearnOS XAI</span>,
  project: { link: "https://github.com/your-org/learnos-xai" },
  docsRepositoryBase: "https://github.com/your-org/learnos-xai/tree/main/packages/docs",
  footer: { text: "LearnOS XAI SDK — MIT License" },
  useNextSeoProps() {
    return { titleTemplate: "%s – LearnOS XAI" };
  },
};
```

### Quick Start Page (`pages/quickstart.mdx`)

```mdx
# Quick Start

## Installation

```bash
pip install learnos-xai
```

## Basic Usage

```python
from sklearn.ensemble import GradientBoostingClassifier
from learnos_xai import XAIWrapper

# Train your model
model = GradientBoostingClassifier().fit(X_train, y_train)

# Wrap it
wrapper = XAIWrapper(
    model=model,
    feature_names=feature_names,
    background_data=X_train[:100],
)

# Explain any prediction
result = wrapper.explain(X_test[0])
print(result.feature_level.top_3_features)
print(result.actions[0].action_text)
print(f"Trust Score: {result.trust_score.score:.2f} ({result.trust_score.label})")
```

## What You Get

Every call to `wrapper.explain()` returns a `MultiLayerExplanation` with:

- **Prediction level**: confidence, model agreement, stability badge
- **Feature level**: SHAP values, ranked contributions, drivers
- **Concept level**: human-readable concept scores (if you provide a `ConceptMap`)
- **Counterfactuals**: 3 minimal changes to flip the prediction
- **Actions**: prioritized, impact-estimated recommendations
- **Trust score**: fidelity × stability × completeness composite
```

---

## `pyproject.toml`

```toml
[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"

[project]
name = "learnos-xai"
version = "0.1.0"
description = "Explainable AI layer for learning recommendation models"
readme = "README.md"
license = { file = "LICENSE" }
requires-python = ">=3.10"
dependencies = [
    "shap>=0.44",
    "scikit-learn>=1.4",
    "numpy>=1.26",
    "pandas>=2.2",
    "pydantic>=2.6",
    "dice-ml>=0.11",
]

[project.optional-dependencies]
narration = ["anthropic>=0.20"]
fastapi   = ["fastapi>=0.110", "uvicorn>=0.27"]
lime      = ["lime>=0.2"]
causal    = ["dowhy>=0.11", "econml>=0.15"]
all       = ["learnos-xai[narration,fastapi,lime,causal]"]
test      = ["pytest>=8.0", "pytest-cov", "httpx"]

[project.urls]
Homepage      = "https://learnos.your-domain.com/docs"
Documentation = "https://learnos.your-domain.com/docs"
Repository    = "https://github.com/your-org/learnos-xai"
```
