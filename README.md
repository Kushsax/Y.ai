# y.ai

*Platform: Explainable AI Learning Intelligence*
*Duration: 4 min 45s*

---

## Opening (15 seconds)

Today we're demonstrating **y.ai** — a learning intelligence platform where every prediction is explainable, every explanation is interactive, and every insight maps to a concrete action. We don't just build models. We make their decisions **understandable, trustworthy, and actionable**.

---

## 1. Platform Overview (30 seconds)

The system ingests a learner's real YouTube data via OAuth, classifies educational content, clusters topics via BERTopic, and builds a knowledge graph with Node2Vec embeddings. A GRU sequence model tracks mastery over time. A two-stage SentenceTransformer retriever and decomposable re-ranker generates recommendations. All of this feeds into nine prediction pipelines — but the point of this demo is what happens **after** the prediction.

---

## 2. Prediction Layer — Nine Model Families (45 seconds)

We run **nine prediction pipelines**, all implemented:

**Models 1 & 2 — Dropout Risk and Burnout Detection.** Both are Gradient Boosting Classifiers with Logistic Regression baselines. Dropout uses eleven session and engagement features — days since last session, active days, watch time trends, completion rates, skip rate, quiz accuracy. Burnout uses eight fatigue features — study time, session duration, late-night activity, consecutive intensity days, retry increases. Both output calibrated probabilities, class-balanced, evaluated on AUC-ROC and Precision-Recall.

**Model 3 — Momentum Score.** Gradient Boosting Regressor on eight velocity features: study streak, weekly hours, watch time growth, topic progression, mastery growth, completion rate.

**Model 4 — Knowledge Mastery.** Three architectures: a Gradient Boosting Classifier baseline on seven features, plus a PyTorch GRU — two-layer, 128 hidden units, 66-dimensional input (graph embedding + difficulty + watch signal), trained with user-level split to prevent leakage.

**Model 5 — Next Best Concept.** Knowledge graph with ZPD-aware scoring plus a parallel EASE collaborative filtering model that generates "because you studied X" explanations.

**Model 6 — Knowledge Gap Detection.** Rule-based + ML hybrid. Gaps feed into the causal DAG as `knowledge_gap_count`, one of the highest-impact dropout features.

**Models 7 & 8 — Topic and Video Ranking.** LambdaMART on six features with NDCG@10 evaluation, plus a two-stage SentenceTransformer retrieval and 5-signal decomposable re-ranker.

**Model 9 — Content Difficulty.** Semantic complexity from embedding distance to cluster centroid, combined with structural difficulty from graph metrics.

All outputs are continuous scores, not binary labels — essential for the SHAP decomposition that follows.

---

## 3. SHAP — Faithful Feature Attribution (45 seconds)

We use **TreeExplainer**, which exploits the exact tree structure of our Gradient Boosting models. Unlike LIME, which approximates with perturbed samples, TreeExplainer computes **exact Shapley values** by traversing decision paths.

For each prediction we generate a **base value** (the model's average output), **per-feature SHAP values** (how each input pushes prediction above or below baseline), and **ranked impacts** by absolute magnitude.

Three explanation levels:
1. **Prediction-level**: "Your dropout probability is 0.73 — here's how we got there from the baseline of 0.42."
2. **Feature-level**: "`days_since_last_session` contributed +0.18, `quiz_accuracy` contributed −0.09."
3. **Concept-level**: We group related features — fatigue signals versus engagement signals — and sum SHAP values to show which *behavior category* drives the prediction.

The key property: base value plus all SHAP values **exactly equals** the prediction. No approximation gap. The explanation *is* the prediction, decomposed.

---

## 4. DoWhy — From Correlation to Causation (45 seconds)

SHAP shows what contributed, but contribution isn't causation. A feature might correlate with the true cause without actually influencing the outcome. That's why we layer **DoWhy** on top.

We define a **causal DAG** encoding domain assumptions: content diversity → study consistency → topics mastered → knowledge gaps → dropout risk. Using the **backdoor criterion**, DoWhy identifies confounders and fits a linear regression estimator to compute the **Average Treatment Effect** with p-value testing.

What this adds beyond SHAP:
- **Causal magnitude**: "Increasing study consistency by 1 SD *causes* a 0.12 reduction in dropout risk."
- **Spurious signal filtering**: High SHAP but non-significant causal effect → it's a correlate, not a cause. We deprioritize it.
- **Intervention validity**: Before recommending an action, we verify that the feature has a real causal pathway to the outcome.

---

## 5. DiCE — What Needs to Change (40 seconds)

SHAP explains why. DoWhy validates causality. **DiCE** answers what the learner actually cares about: **"What do I change to reduce my risk?"**

We wrap a RandomForestRegressor in DiCE's genetic search to find **minimal feature changes** that move the prediction into a target range. Each counterfactual is **verified** by feeding it back through the model.

Example: burnout probability of 0.82 generates three diverse counterfactuals:
1. Reduce late-night activity from 0.6 to 0.25 and intensity days from 7 to 3 → burnout drops to 0.35
2. Reduce daily study time from 8.5h to 5h → burnout drops to 0.41
3. Reduce max session from 180 to 90 minutes → burnout drops to 0.38

Multiple paths give the learner **agency** — "I can't reduce study time, but I can stop studying at 2 AM."

---

## 6. Integrated Pipeline & What-If (30 seconds)

These three form a **verification chain**:
1. SHAP identifies what matters in the model
2. DoWhy validates which of those have genuine causal pathways
3. DiCE generates actions for causally validated features

A feature high in SHAP, significant in DoWhy, and present in DiCE counterfactuals is a **triple-confirmed** intervention target. This prevents the most dangerous XAI failure: recommending changes that look good in the model but don't work in reality.

The frontend provides **live What-If interaction** — modify any feature, the model recomputes, SHAP recalculates, explanations update side-by-side. Async computation runs on Celery workers so recalculations don't block the API.

---

## 7. Stability, Actions & Closing (25 seconds)

We track explanation **stability** — monitoring top contributing features across sessions, measuring SHAP fluctuations under perturbation, and checking cross-model agreement between Gradient Boosting and Logistic Regression.

Every explanation ends with a **prioritized action** derived from counterfactual analysis, filtered through causal validation: "Spacing your study sessions more evenly reduces burnout probability by 0.18 (±0.03)." Actions are personalized, quantified, and causally grounded.

**In summary**: y.ai doesn't just predict risk. It decomposes predictions through exact SHAP, validates causality through DoWhy, generates counterfactual guidance through DiCE, supports interactive exploration, and delivers actions that close the loop between prediction and intervention.

---

*Total: 4 min 45s*

| Section | Time | Focus |
|---|---|---|
| Opening | 15s | Thesis |
| Platform Overview | 30s | Infrastructure, compressed |
| **Prediction Layer** | **45s** | **All 9 model families** |
| **SHAP** | **45s** | **TreeExplainer, faithfulness, 3 levels** |
| **DoWhy** | **45s** | **Causal DAG, backdoor criterion** |
| **DiCE** | **40s** | **Counterfactuals, diversity, examples** |
| **Integrated + What-If** | **30s** | **Triple-confirmation + live interaction** |
| **Stability + Actions + Close** | **25s** | **Tracking, actions, summary** |

**XAI focus: ~3 min 25s of 4 min 45s (~72%)**
