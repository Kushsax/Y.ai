# XAI Engine — Explainability Layer Deep Dive

## Core Philosophy

> "No prediction without an explanation. No explanation without an action."

The XAI engine operates in **four stages**: Prediction → Explanation → Diagnosis → Prescription.
Every stage has a computable output that feeds the next. LLMs narrate; they never generate.

---

## Stage 1 — Prediction

### Model Architecture

```python
# Primary model: Gradient Boosted Trees (sklearn / XGBoost)
# Why: Fastest SHAP TreeExplainer (exact, not approximate)
# Secondary model: Logistic Regression (interpretable baseline)
# Tertiary: GNN over learner-concept graph (EGNN for graph explanation)

from sklearn.ensemble import GradientBoostingClassifier
from xgboost import XGBClassifier

MODELS = {
    "gbt": GradientBoostingClassifier(n_estimators=200, max_depth=4),
    "logistic": LogisticRegression(C=1.0, max_iter=500),
    "egnn": EquivariantGNN(node_features=32, edge_features=8, layers=4),
}
```

### Input Feature Schema

```python
class LearnerFeatures(BaseModel):
    # Engagement features
    avg_session_duration_min: float      # 0–300
    sessions_last_7_days: int            # 0–100
    quiz_completion_rate: float          # 0.0–1.0
    
    # Performance features
    avg_quiz_score: float                # 0.0–100.0
    streak_days: int                     # 0–365
    topics_mastered: int                 # 0–500
    
    # Behavioral features
    help_requests_per_session: float     # 0–50
    video_rewatch_rate: float            # 0.0–1.0
    note_taking_frequency: float         # 0.0–1.0
    peer_interaction_score: float        # 0.0–1.0
    
    # Knowledge graph features
    concept_graph_density: float         # 0.0–1.0 (from Zettelkasten)
    knowledge_gap_count: int             # 0–200
    
    # YouTube / content features
    youtube_watch_completion_rate: float # 0.0–1.0
    content_diversity_score: float       # 0.0–1.0
```

### Prediction Outputs

```python
class PredictionOutput(BaseModel):
    learner_id: str
    timestamp: datetime
    
    # Primary prediction
    next_topic_recommendation: str
    dropout_risk_score: float           # 0.0–1.0
    mastery_probability: float          # 0.0–1.0
    engagement_forecast: float          # next 7 days
    
    # Model metadata
    model_used: str
    model_version: str
    prediction_confidence: float
    prediction_hash: str                # for cache keying
```

---

## Stage 2 — Explanation (XAI Core)

### Layer 1: Prediction-Level Explanation

```python
# Global explanation: why did the model give THIS overall score?
class PredictionLevelExplanation(BaseModel):
    prediction_summary: str              # "High dropout risk (0.83)"
    confidence_interval: tuple[float, float]
    model_agreement: float               # across ensemble
    stability_score: float               # Lipschitz stability estimate
    fidelity_score: float                # local approximation fidelity
```

**Stability Indicator computation:**
```python
def compute_stability(explainer, instance, n_perturb=50, epsilon=0.01):
    """
    Lipschitz-based stability: max(|explanation(x) - explanation(x')|) / |x - x'|
    Lower = more stable explanation
    """
    perturbations = instance + np.random.normal(0, epsilon, (n_perturb, len(instance)))
    base_shap = explainer.shap_values(instance)
    perturb_shap = [explainer.shap_values(p) for p in perturbations]
    distances = [
        np.linalg.norm(base_shap - p_shap) / (np.linalg.norm(instance - perturb) + 1e-8)
        for p_shap, perturb in zip(perturb_shap, perturbations)
    ]
    return 1.0 / (1.0 + np.max(distances))  # normalize to [0, 1]
```

---

### Layer 2: Feature-Level Explanation (SHAP)

```python
import shap

def compute_shap_explanation(model, instance, background_data):
    """
    Use TreeExplainer for tree models (exact), KernelExplainer fallback.
    Returns signed SHAP values per feature.
    """
    if hasattr(model, 'tree_'):
        explainer = shap.TreeExplainer(model, background_data)
    else:
        explainer = shap.KernelExplainer(model.predict_proba, background_data)
    
    shap_values = explainer.shap_values(instance)
    
    # Rank by absolute contribution
    feature_impact = sorted(
        zip(FEATURE_NAMES, shap_values[1]),  # class=1 (dropout/risk)
        key=lambda x: abs(x[1]),
        reverse=True
    )
    
    return FeatureLevelExplanation(
        shap_values=dict(feature_impact),
        top_3_features=[f[0] for f in feature_impact[:3]],
        base_value=explainer.expected_value[1],
        feature_contributions=feature_impact,
    )
```

**Output schema:**
```python
class FeatureLevelExplanation(BaseModel):
    shap_values: dict[str, float]       # feature → signed SHAP value
    top_3_features: list[str]           # stored for consistency tracking
    base_value: float                   # E[f(x)] — model baseline
    feature_contributions: list[tuple]  # ranked (feature, shap_value) pairs
    positive_drivers: list[str]         # features pushing prediction UP
    negative_drivers: list[str]         # features pushing prediction DOWN
```

---

### Layer 3: Concept-Level Explanation

```python
# Map raw features → human concepts using a concept taxonomy
CONCEPT_MAP = {
    "Study Consistency": ["sessions_last_7_days", "streak_days", "avg_session_duration_min"],
    "Knowledge Depth": ["topics_mastered", "avg_quiz_score", "concept_graph_density"],
    "Learning Engagement": ["video_rewatch_rate", "note_taking_frequency", "youtube_watch_completion_rate"],
    "Social Learning": ["peer_interaction_score", "help_requests_per_session"],
    "Knowledge Gaps": ["knowledge_gap_count", "quiz_completion_rate"],
}

def compute_concept_explanation(feature_shap: dict[str, float]) -> ConceptExplanation:
    """
    Aggregate SHAP values to concept level.
    Concept SHAP = sum of member feature SHAPs (signed).
    """
    concept_scores = {}
    for concept, features in CONCEPT_MAP.items():
        concept_scores[concept] = sum(
            feature_shap.get(f, 0.0) for f in features
        )
    return ConceptExplanation(
        concept_scores=concept_scores,
        dominant_concept=max(concept_scores, key=lambda k: abs(concept_scores[k])),
        concept_ranking=sorted(concept_scores.items(), key=lambda x: abs(x[1]), reverse=True),
    )
```

---

## Stage 3 — Diagnosis (Counterfactual Engine)

### DiCE-based Counterfactual Generation

```python
import dice_ml

def generate_counterfactuals(
    model, instance_df, feature_schema, n_counterfactuals=3
) -> list[Counterfactual]:
    """
    Find MINIMAL feature changes to flip prediction below dropout_threshold.
    Uses DiCE (Diverse Counterfactual Explanations).
    """
    d = dice_ml.Data(
        dataframe=background_df,
        continuous_features=CONTINUOUS_FEATURES,
        outcome_name="dropout_risk"
    )
    m = dice_ml.Model(model=model, backend="sklearn")
    exp = dice_ml.Dice(d, m, method="random")
    
    dice_exp = exp.generate_counterfactuals(
        instance_df,
        total_CFs=n_counterfactuals,
        desired_class="opposite",
        proximity_weight=1.5,   # prefer minimal changes
        diversity_weight=1.0,
        features_to_vary=MUTABLE_FEATURES,  # can't change age/prior education
    )
    
    return [
        Counterfactual(
            changed_features=cf_dict,
            n_changes=len([k for k, v in cf_dict.items() if v != instance_dict[k]]),
            resulting_prediction=cf_pred,
            human_readable=render_cf_human_readable(cf_dict, instance_dict),
        )
        for cf_dict, cf_pred in dice_exp.cf_examples_list
    ]
```

**Human-readable rendering:**
```python
def render_cf_human_readable(cf: dict, original: dict) -> str:
    changes = []
    for feature, new_val in cf.items():
        old_val = original[feature]
        if abs(new_val - old_val) > 0.01:
            direction = "increase" if new_val > old_val else "decrease"
            label = FEATURE_LABELS[feature]
            changes.append(f"{direction} {label} from {old_val:.1f} to {new_val:.1f}")
    return "To change the prediction: " + "; ".join(changes[:3])
```

---

## Stage 4 — Prescription (Action Recommendation)

```python
def generate_actions(
    prediction: PredictionOutput,
    explanation: FeatureLevelExplanation,
    counterfactuals: list[Counterfactual],
) -> list[Action]:
    """
    Actions derived ONLY from model output + counterfactuals.
    NO hard-coded rules. Actions are counterfactual paths, ranked by:
    1. Estimated impact (delta in risk score)
    2. Feasibility (number of feature changes required)
    3. Time horizon (short/medium/long term)
    """
    actions = []
    
    # Extract actionable directions from counterfactuals
    for cf in counterfactuals:
        for feature, new_val in cf.changed_features.items():
            if feature not in MUTABLE_FEATURES:
                continue
            
            delta = new_val - prediction.input_features[feature]
            impact_estimate = abs(cf.delta_prediction) / cf.n_changes
            
            actions.append(Action(
                feature_target=feature,
                direction="increase" if delta > 0 else "decrease",
                target_value=new_val,
                estimated_impact=impact_estimate,
                impact_label=impact_label(impact_estimate),
                action_text=ACTION_TEMPLATES[feature].format(
                    direction="increase" if delta > 0 else "reduce",
                    value=format_feature_value(feature, new_val),
                ),
                time_horizon=TIME_HORIZONS[feature],
                priority_rank=None,  # assigned after sorting
            ))
    
    # Sort by impact, assign priority
    actions.sort(key=lambda a: a.estimated_impact, reverse=True)
    for i, action in enumerate(actions[:5]):
        action.priority_rank = i + 1
    
    return actions[:5]
```

---

## Dual-Audience Narration (LLM Layer)

```python
LEARNER_PROMPT = """
You are a supportive learning coach. Below is a computed explanation of a learner's current status.
Do NOT add any new facts. Narrate ONLY what is in the explanation JSON below.
Be motivational, use plain language (no jargon), max 3 sentences.

Explanation JSON:
{explanation_json}
"""

INSTRUCTOR_PROMPT = """
You are an educational data analyst. Below is a computed explanation of a learner's model prediction.
Do NOT add any new facts. Narrate ONLY what is in the explanation JSON below.
Include: feature contributions, model confidence, stability score, top concept areas.
Technical language is appropriate. Max 4 sentences.

Explanation JSON:
{explanation_json}
"""
```

---

## Explanation Consistency Tracker

```python
class ConsistencyTracker:
    """
    Stores top-3 features per session in TimescaleDB.
    Computes Jaccard similarity between consecutive sessions.
    Flags if similarity < threshold (explanation drift).
    """
    
    DRIFT_THRESHOLD = 0.4  # Jaccard similarity below this = flag
    
    def record(self, learner_id: str, top_3: list[str], timestamp: datetime):
        db.execute("""
            INSERT INTO explanation_history (learner_id, top_3_features, timestamp)
            VALUES ($1, $2, $3)
        """, learner_id, top_3, timestamp)
    
    def check_consistency(self, learner_id: str) -> ConsistencyReport:
        history = db.fetchall("""
            SELECT top_3_features, timestamp FROM explanation_history
            WHERE learner_id = $1
            ORDER BY timestamp DESC LIMIT 10
        """, learner_id)
        
        similarities = [
            jaccard(set(history[i].top_3), set(history[i+1].top_3))
            for i in range(len(history) - 1)
        ]
        
        return ConsistencyReport(
            history=history,
            similarities=similarities,
            is_consistent=all(s >= self.DRIFT_THRESHOLD for s in similarities[-3:]),
            flag_message="⚠ Explanation factors shifted significantly" 
                if not all(s >= self.DRIFT_THRESHOLD for s in similarities[-3:]) else None,
        )
```

---

## Trust Score Computation

```python
def compute_trust_score(
    fidelity: float,      # local approximation accuracy (0–1)
    stability: float,     # Lipschitz stability (0–1)
    completeness: float,  # % variance explained by top-5 features (0–1)
) -> TrustScore:
    """
    Weighted composite trust score.
    Weights tuned from XAI literature (Alvarez-Melis & Jaakkola 2018).
    """
    weights = {"fidelity": 0.45, "stability": 0.35, "completeness": 0.20}
    score = (
        weights["fidelity"] * fidelity +
        weights["stability"] * stability +
        weights["completeness"] * completeness
    )
    return TrustScore(
        score=score,
        fidelity=fidelity,
        stability=stability,
        completeness=completeness,
        label="High" if score > 0.75 else "Medium" if score > 0.5 else "Low",
    )
```
