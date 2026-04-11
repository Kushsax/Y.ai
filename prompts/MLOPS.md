# MLOps / LLMOps & Drift Monitoring

## MLOps Pipeline Overview

```
Training Data → Feature Engineering → Model Training (MLflow tracked)
                                              ↓
                                      Model Registry
                                              ↓
                              ┌───────────────┼──────────────────┐
                              ↓               ↓                  ↓
                      Staging Deploy    Shadow Deploy      Production Deploy
                              ↓               ↓                  ↓
                      Canary Testing   A/B Comparison     Live Traffic
                              ↓               ↓                  ↓
                         Metrics ──────────────────────→ Drift Monitor
                                                                  ↓
                                                      Alert → Retrain Trigger
```

---

## MLflow Integration

### Experiment Structure

```
MLflow Experiments:
├── learnos_gbt_training          # GBT model experiments
├── learnos_logistic_training     # Logistic regression experiments  
├── learnos_cbm_training          # Concept Bottleneck Model
├── learnos_egnn_training         # EGNN graph model
├── learnos_xai_evaluation        # XAI quality benchmarks
└── learnos_recsys_evaluation     # RecSys metrics (NDCG, precision)
```

### Tracked Artifacts per Run

```python
# Training artifacts stored in MLflow
artifacts = {
    "model.pkl": trained_model,
    "shap_explainer.pkl": shap_explainer,
    "background_data.npy": background_sample,
    "feature_schema.json": feature_metadata,
    "shap_baseline_distribution.json": {
        feature: {
            "mean": float, "std": float,
            "p10": float, "p25": float, "p50": float, "p75": float, "p90": float,
        }
        for feature in FEATURE_NAMES
    },
    "concept_map.json": concept_taxonomy,
    "monotone_constraints.json": constraints,
    "validation_report.html": shap_summary_plot,
}

# Metrics logged per run
metrics = {
    # Model quality
    "val_auc_roc":            float,
    "val_f1":                 float,
    "val_precision_at_5":     float,
    
    # XAI quality
    "explanation_fidelity":   float,  # mean across 1000 val instances
    "explanation_stability":  float,  # mean Lipschitz stability
    "explanation_completeness": float,
    "trust_score_mean":       float,
    
    # Counterfactual quality
    "cf_validity_rate":       float,  # % of CFs that actually flip
    "cf_proximity_mean":      float,  # mean L1 distance of CFs
    
    # RecSys quality
    "ndcg_at_10":             float,
    "coverage":               float,
    "diversity":              float,
}
```

---

## Drift Detection System

### Feature Drift (Data Drift)

```python
class FeatureDriftMonitor:
    """
    Monitors input feature distributions.
    Compares current 7-day window against training baseline.
    
    Methods:
    - PSI (Population Stability Index): categorical + continuous
    - KS Test: continuous features
    - Chi-squared: categorical features
    """
    
    PSI_THRESHOLDS = {
        "info":     0.10,  # small change
        "warning":  0.20,  # moderate change → monitor
        "critical": 0.25,  # severe change → trigger retraining
    }
    
    async def run_detection(self) -> DriftReport:
        # Fetch 7-day window of predictions
        current_features = await self.fetch_recent_features(days=7)
        baseline = await self.load_baseline_distribution()
        
        feature_psi = {}
        for feature in FEATURE_NAMES:
            psi = self.compute_psi(
                baseline[feature]["distribution"],
                current_features[feature].values,
            )
            feature_psi[feature] = {
                "psi": psi,
                "severity": self.classify_severity(psi),
                "baseline_mean": baseline[feature]["mean"],
                "current_mean": float(current_features[feature].mean()),
            }
        
        # Publish alert if any feature is critical
        critical_features = [f for f, v in feature_psi.items() if v["severity"] == "critical"]
        if critical_features:
            await self.publish_alert(DriftAlert(
                alert_type="feature_drift",
                severity="critical",
                affected_features=critical_features,
                message=f"Critical feature drift detected in: {', '.join(critical_features)}",
                recommendation="Trigger model retraining with recent data",
            ))
        
        return DriftReport(feature_psi=feature_psi, critical_features=critical_features)
    
    def compute_psi(self, expected: list[float], actual: np.ndarray) -> float:
        """Population Stability Index: 0 = no change, 0.25+ = critical."""
        bins = np.percentile(expected, np.arange(0, 110, 10))
        bins[0] = -np.inf
        bins[-1] = np.inf
        
        exp_pct = np.histogram(expected, bins)[0] / len(expected)
        act_pct = np.histogram(actual, bins)[0] / len(actual)
        
        # Avoid log(0)
        exp_pct = np.where(exp_pct == 0, 1e-10, exp_pct)
        act_pct = np.where(act_pct == 0, 1e-10, act_pct)
        
        return float(np.sum((act_pct - exp_pct) * np.log(act_pct / exp_pct)))
```

### Explanation Drift (SHAP Distribution Drift)

```python
class ExplanationDriftMonitor:
    """
    Monitors SHAP value distributions.
    If SHAP distributions shift, explanation quality degrades even if
    model predictions look stable. This is explanation-specific drift.
    """
    
    async def run_detection(self) -> ExplanationDriftReport:
        # Fetch SHAP distributions from TimescaleDB (7-day window vs 30-day baseline)
        current_shap = await self.timescale.fetch_shap_distribution(days=7)
        baseline_shap = await self.timescale.fetch_shap_distribution(days=30, offset=7)
        
        shap_drift = {}
        for feature in FEATURE_NAMES:
            psi = self.compute_psi(baseline_shap[feature], current_shap[feature])
            rank_shift = self.compute_rank_shift(
                baseline_shap, current_shap, feature
            )
            shap_drift[feature] = {
                "psi": psi,
                "rank_shift": rank_shift,  # positions moved in importance ranking
                "severity": self.classify_severity(psi),
            }
        
        # Check if top-3 explanation features have changed globally
        baseline_top3 = sorted(baseline_shap, key=lambda f: abs(baseline_shap[f]["mean"]), reverse=True)[:3]
        current_top3  = sorted(current_shap,  key=lambda f: abs(current_shap[f]["mean"]),  reverse=True)[:3]
        
        global_consistency = len(set(baseline_top3) & set(current_top3)) / 3
        
        return ExplanationDriftReport(
            shap_drift=shap_drift,
            global_consistency_score=global_consistency,
            top3_changed=set(baseline_top3) != set(current_top3),
        )
    
    def compute_rank_shift(self, baseline: dict, current: dict, feature: str) -> int:
        """How many positions did this feature move in the importance ranking?"""
        baseline_rank = sorted(
            baseline.keys(), key=lambda f: abs(baseline[f]["mean"]), reverse=True
        ).index(feature)
        current_rank = sorted(
            current.keys(), key=lambda f: abs(current[f]["mean"]), reverse=True
        ).index(feature)
        return abs(current_rank - baseline_rank)
```

---

## Model Retraining Pipeline

```python
# Triggered by: Celery task from drift alert OR manual trigger from Grafana

class RetrainingPipeline:
    """
    Full model retraining with recent data.
    Uses MLflow for experiment tracking.
    Promotes to production only if new model is better.
    """
    
    async def run(self, trigger: RetrainTrigger) -> RetrainResult:
        
        with mlflow.start_run(run_name=f"retrain_{trigger.reason}_{datetime.now().isoformat()}"):
            
            # 1. Fetch recent data (last 30 days)
            X_train, y_train = await self.fetch_training_data(days=30)
            X_val, y_val = await self.fetch_training_data(days=7, split="val")
            
            # 2. Train new model
            new_model = XGBClassifier(**self.hyperparams)
            new_model.fit(X_train, y_train)
            
            # 3. Compute XAI quality metrics
            explainer = shap.TreeExplainer(new_model, X_train[:200])
            new_metrics = self.evaluate_xai_quality(new_model, explainer, X_val, y_val)
            
            # 4. Compare against current production model
            current_metrics = await self.fetch_current_model_metrics()
            
            mlflow.log_metrics(new_metrics)
            
            # 5. Promote only if improvements are significant
            should_promote = (
                new_metrics["val_auc_roc"] > current_metrics["val_auc_roc"] - 0.01
                and new_metrics["trust_score_mean"] > current_metrics["trust_score_mean"] - 0.02
                and new_metrics["explanation_stability"] > 0.65
            )
            
            if should_promote:
                mlflow.register_model(
                    f"runs:/{mlflow.active_run().info.run_id}/model",
                    "learnos_risk_model",
                    tags={"promoted_by": trigger.reason, "auto_promoted": "true"},
                )
                await self.hot_swap_model(new_model, explainer)
                return RetrainResult(promoted=True, new_metrics=new_metrics)
            else:
                return RetrainResult(promoted=False, reason="insufficient_improvement")
```

---

## LLMOps

### Prompt Version Control

```python
# All prompts are versioned in the database, not hardcoded

class PromptRegistry:
    """
    Prompts are stored in PostgreSQL.
    Each prompt has: version, template, audience, created_at.
    Active prompt per audience fetched at runtime.
    Can A/B test prompts without redeploy.
    """
    
    async def get_active_prompt(self, audience: str) -> PromptTemplate:
        return await db.fetchone("""
            SELECT template, version FROM prompt_templates
            WHERE audience = $1 AND is_active = true
            ORDER BY created_at DESC LIMIT 1
        """, audience)
    
    async def ab_test_prompt(
        self, 
        audience: str,
        learner_id: str,
    ) -> PromptTemplate:
        """50/50 A/B split based on learner_id hash."""
        variant = int(hashlib.md5(learner_id.encode()).hexdigest(), 16) % 2
        return await db.fetchone("""
            SELECT template, version FROM prompt_templates
            WHERE audience = $1 AND ab_variant = $2 AND is_active = true
        """, audience, variant)
```

### LLM Observability

```python
# All LLM calls logged to PostgreSQL for:
# - Latency tracking
# - Token usage (cost monitoring)  
# - Output quality rating (from human feedback)
# - Prompt version tracking

@contextmanager
def track_llm_call(explanation_id: str, audience: str, prompt_version: str):
    start_time = time.perf_counter()
    call_record = {
        "explanation_id": explanation_id,
        "audience": audience,
        "prompt_version": prompt_version,
        "started_at": datetime.utcnow(),
    }
    
    try:
        yield call_record
    finally:
        call_record["latency_ms"] = (time.perf_counter() - start_time) * 1000
        asyncio.create_task(db.execute(
            "INSERT INTO llm_calls VALUES ($1, $2, $3, $4, $5, $6)",
            *call_record.values()
        ))
```

---

## Grafana Dashboards

### Dashboard 1: Model Health
- AUC-ROC over time (line chart)
- Prediction distribution (histogram, updated hourly)
- Latency p50/p95/p99 (area chart)
- Cache hit rate (gauge)

### Dashboard 2: XAI Quality
- Trust score distribution (violin plot)
- Explanation stability over time (line chart)
- Top-3 feature consistency score (bar chart)
- Counterfactual validity rate (gauge)

### Dashboard 3: Drift Monitor
- PSI heatmap: features × time windows
- SHAP rank shifts (animated bar race chart)
- Alerts table: triggered/resolved/suppressed
- Retraining history (timeline)

### Dashboard 4: LLMOps
- Narration latency p50/p95 (line chart)
- Token usage (cost) per day (bar chart)
- User rating distribution (histogram)
- A/B test performance comparison (side-by-side)
