# RecSys & ML Models — LearnOS

## Recommendation System Architecture

### Core Framework: ACM RecSys 2024+ Approaches

LearnOS implements a **multi-stage recommendation pipeline** with explainability as a first-class constraint, not an afterthought.

```
Candidate Generation → Scoring → Re-ranking (XAI-constrained) → Recommendation
```

---

## Stage 1: Candidate Generation

### Knowledge Graph Embeddings (EGNN)

```python
# Equivariant Graph Neural Network on the learner-concept graph
# Nodes: learners, concepts, topics, skills
# Edges: mastery (learner→concept), prerequisite (concept→concept),
#         co-occurrence (concept↔concept from paper/video data)

class LearnerConceptEGNN(torch.nn.Module):
    """
    E(n)-equivariant GNN for learner-concept interaction modeling.
    
    Why EGNN: Invariant to permutation of concepts — ordering of
    concepts in curriculum shouldn't bias the recommendation.
    
    Based on: Satorras et al. 2021 "E(n) Equivariant Graph Neural Networks"
    """
    def __init__(self, node_dim=64, edge_dim=16, n_layers=4):
        super().__init__()
        self.node_embed = nn.Embedding(N_CONCEPTS, node_dim)
        self.egnn_layers = nn.ModuleList([
            EGNNLayer(node_dim, edge_dim) for _ in range(n_layers)
        ])
        self.readout = nn.Linear(node_dim, EMBEDDING_DIM)
    
    def forward(self, learner_subgraph):
        # Returns 128-dim concept embeddings in learner's skill space
        h = self.node_embed(learner_subgraph.x)
        for layer in self.egnn_layers:
            h, _ = layer(h, learner_subgraph.edge_index, learner_subgraph.edge_attr)
        return self.readout(h)
```

**Explainability hook:** GNN node attributions via GNNExplainer — shows *which concepts in the learner's graph* drove the recommendation. Surfaced in the causal DAG view.

---

### Collaborative Filtering (Matrix Factorization + EASE)

```python
# EASE (Embarrassingly Shallow AutoEncoders for Sparse Data)
# Steck 2019 — performs surprisingly well for implicit feedback
# Advantage: EXACT closed-form solution → stable, reproducible
# Explainable: item-item similarity matrix is interpretable

class EASEModel:
    def fit(self, interaction_matrix: csr_matrix):
        # Closed-form: B = I - P · diag(1/diag(P)) where P = (X'X + λI)^{-1}
        G = interaction_matrix.T @ interaction_matrix
        G += self.lambda_ * eye(G.shape[0])
        P = linalg.inv(G.toarray())
        B = P / (-np.diag(P))
        np.fill_diagonal(B, 0)
        self.item_item_matrix = B  # This IS the explanation
    
    def explain(self, learner_history: list[str], recommended_item: str) -> list[str]:
        """What past interactions led to this recommendation?"""
        rec_idx = ITEM_INDEX[recommended_item]
        weights = [(self.item_item_matrix[ITEM_INDEX[h], rec_idx], h) 
                   for h in learner_history]
        return sorted(weights, reverse=True)[:3]
```

---

### Generative Conversational RecSys

```python
# Recent approach: Frame recommendation as multi-turn dialogue
# Reference: He et al. 2023 "Large Language Models as Zero-Shot Conversational RecSys"
# Our approach: LLM for INTERFACE, traditional RecSys for COMPUTATION

class ConversationalRecSys:
    """
    User asks: "What should I learn next given I just finished calculus?"
    
    Flow:
    1. Parse intent (LLM) → extract constraints
    2. Filter candidates (EASE/EGNN) → top-50 by score  
    3. Re-rank by constraint match (rules engine) → top-10
    4. LLM formats response with explanations from step 2
    5. User can ask "why?" → explanation is EASE item-item weights
    """
    
    def recommend_conversational(
        self, 
        user_message: str,
        learner_context: LearnerFeatures,
        conversation_history: list[dict],
    ) -> ConversationalRecommendation:
        
        # Step 1: Intent parsing (LLM)
        constraints = self.parse_intent(user_message, conversation_history)
        
        # Step 2: Candidate generation (EGNN + EASE ensemble)
        candidates = self.generate_candidates(learner_context, constraints, n=50)
        
        # Step 3: Re-rank (diversity + novelty + SHAP-aligned)
        ranked = self.rerank(candidates, learner_context, constraints)
        
        # Step 4: Explain selection (from model, not LLM)
        explanations = [self.explain_recommendation(c, learner_context) for c in ranked[:3]]
        
        # Step 5: LLM narrates with explanations
        return self.narrate_recommendation(ranked[:3], explanations, user_message)
```

---

## Stage 2: Scoring Models

### Gradient Boosted Trees (Primary XAI Model)

```python
# XGBoost with SHAP-compatible training
# Monotonicity constraints on key features:
# - avg_quiz_score must positively correlate with mastery_probability
# - knowledge_gap_count must negatively correlate with mastery_probability
# This makes explanations more faithful and human-verifiable

model = XGBClassifier(
    n_estimators=300,
    max_depth=6,
    learning_rate=0.05,
    monotone_constraints={
        "avg_quiz_score": 1,        # +1 = must increase with output
        "knowledge_gap_count": -1,  # -1 = must decrease with output  
    },
    tree_method="hist",             # fast, exact SHAP compatible
    enable_categorical=True,
)
```

### Self-Interpretable Models (Concept Bottleneck Models)

```python
# Koh et al. 2020 — "Concept Bottleneck Models"
# Two-stage: input → concepts → prediction
# Every prediction is explained in terms of human-defined concepts
# No post-hoc explanation needed — the model IS the explanation

class ConceptBottleneckModel(nn.Module):
    """
    Stage 1: Input features → concept scores (e.g. "Study Consistency: 0.7")
    Stage 2: Concept scores → prediction (dropout risk, recommendation)
    
    Learner sees: "Your dropout risk is 0.83 because:
    - Study Consistency: 0.3/1.0 (LOW) ← primary driver
    - Knowledge Depth: 0.8/1.0 (HIGH) ← protective factor"
    
    This is inherently explainable without SHAP post-hoc.
    """
    def __init__(self, n_features, n_concepts, n_outputs):
        super().__init__()
        self.concept_layer = nn.Sequential(
            nn.Linear(n_features, 64),
            nn.ReLU(),
            nn.Linear(64, n_concepts),
            nn.Sigmoid()  # concept scores in [0, 1]
        )
        self.prediction_layer = nn.Linear(n_concepts, n_outputs)
    
    def forward(self, x):
        concepts = self.concept_layer(x)
        prediction = self.prediction_layer(concepts)
        return prediction, concepts  # BOTH returned for explanation
    
    def explain(self, x):
        pred, concepts = self.forward(x)
        concept_weights = self.prediction_layer.weight[1]  # class=risk
        contributions = concepts * concept_weights
        return {
            CONCEPT_NAMES[i]: {
                "score": concepts[i].item(),
                "contribution": contributions[i].item()
            }
            for i in range(len(CONCEPT_NAMES))
        }
```

---

## Stage 3: Re-ranking with XAI Constraints

```python
def xai_constrained_rerank(
    candidates: list[Candidate],
    learner: LearnerFeatures,
    explanation_history: ConsistencyReport,
) -> list[Candidate]:
    """
    Re-rank to maximize:
    1. Predicted utility (score)
    2. Explanation consistency (prefer recommendations explainable 
       by same factors as before, unless drift is intentional)
    3. Counterfactual alignment (prefer items that directly address
       the top counterfactual action)
    4. Diversity (MMR — Maximal Marginal Relevance)
    """
    
    for candidate in candidates:
        # Score from primary model
        base_score = candidate.model_score
        
        # Consistency bonus: does this align with historical top features?
        consistency_bonus = compute_consistency_bonus(
            candidate, explanation_history.top_3_features
        )
        
        # Counterfactual alignment: does this directly address the flip path?
        cf_alignment = compute_cf_alignment(candidate, learner.counterfactuals)
        
        # Diversity penalty (MMR)
        diversity_penalty = compute_mmr_penalty(candidate, already_selected)
        
        candidate.final_score = (
            0.6 * base_score +
            0.2 * consistency_bonus +
            0.15 * cf_alignment -
            0.05 * diversity_penalty
        )
    
    return sorted(candidates, key=lambda c: c.final_score, reverse=True)
```

---

## MLOps / LLMOps Pipeline

### Experiment Tracking (MLflow)

```python
# All model training runs tracked:
# - Input feature distributions (data drift detection baseline)
# - SHAP value distributions (explanation drift baseline)
# - Model metrics: AUC, precision@K, NDCG@10
# - Hyperparameters, random seeds
# - Model artifacts + SHAP explainer objects

with mlflow.start_run(run_name="gbt_v2.3_shap_monotone"):
    mlflow.log_params({
        "n_estimators": 300,
        "max_depth": 6,
        "monotone_constraints": str(MONOTONE_CONSTRAINTS),
    })
    
    # Train model
    model.fit(X_train, y_train)
    
    # Compute + log SHAP baseline distribution
    explainer = shap.TreeExplainer(model, X_background)
    shap_values = explainer.shap_values(X_val)
    
    mlflow.log_metrics({
        "val_auc": roc_auc_score(y_val, model.predict_proba(X_val)[:, 1]),
        "shap_mean_abs_avg": np.mean(np.abs(shap_values)).mean(),
        "explanation_stability": np.mean([
            compute_stability(explainer, X_val[i]) for i in range(100)
        ]),
    })
    
    # Register in model registry
    mlflow.sklearn.log_model(model, "model", registered_model_name="learnos_risk_model")
    mlflow.log_artifact("shap_explainer.pkl", "explainer")
```

### Drift Detection

```python
class ExplanationDriftMonitor:
    """
    Monitors SHAP value distributions over time.
    Alerts when explanation distribution shifts significantly.
    
    Metrics:
    - PSI (Population Stability Index) on SHAP values
    - KL divergence on feature importance rankings
    - Jaccard on top-3 features (session-level)
    
    Published to Kafka topic: drift.alerts
    Visualized in Grafana: "Explanation Drift" dashboard
    """
    
    PSI_THRESHOLD = 0.2    # moderate drift
    PSI_CRITICAL  = 0.25   # severe drift → trigger retraining
    
    def compute_psi(self, expected: np.ndarray, actual: np.ndarray) -> float:
        """Population Stability Index on SHAP value distribution."""
        bins = np.percentile(expected, np.arange(0, 110, 10))
        expected_pct = np.histogram(expected, bins)[0] / len(expected) + 1e-10
        actual_pct   = np.histogram(actual,   bins)[0] / len(actual)   + 1e-10
        return np.sum((actual_pct - expected_pct) * np.log(actual_pct / expected_pct))
```

---

## Model Metrics & Evaluation

### Recommendation Quality

| Metric | Computation | Target |
|---|---|---|
| NDCG@10 | Normalized Discounted Cumulative Gain | > 0.65 |
| Precision@5 | Relevant in top-5 recommendations | > 0.55 |
| Coverage | % catalog recommended at least once | > 0.40 |
| Serendipity | Novel + relevant recommendations | > 0.20 |
| Diversity | Intra-list distance (MMR) | > 0.60 |

### XAI Quality

| Metric | Computation | Target |
|---|---|---|
| Fidelity | Local surrogate accuracy | > 0.85 |
| Stability | 1 / (1 + max Lipschitz) | > 0.70 |
| Completeness | % variance in top-5 features | > 0.75 |
| Trust Score | Weighted composite | > 0.72 |
| CF Validity | % counterfactuals that actually flip | > 0.90 |
| CF Proximity | Mean L1 distance of CFs | minimize |

### Human-in-the-Loop Metrics

| Metric | Computation | Target |
|---|---|---|
| Explanation rating | Mean user rating (1–5) | > 3.8 |
| Action adoption rate | % learners who followed action | > 0.25 |
| Behavior change rate | Action → outcome improvement | > 0.15 |
| Correction rate | % explanations corrected by user | < 0.10 |
