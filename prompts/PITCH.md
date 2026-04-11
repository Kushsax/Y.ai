# Pitch Deck & Demo Script — LearnOS

## Pitch Deck Structure (12 slides, 5 minutes)

---

### Slide 1 — Hook
**"83% dropout risk. But why? And what now?"**

Visual: Screenshot of a learner card showing high risk score — but NO explanation beneath it (black box).
Caption: "This is every learning platform today."

---

### Slide 2 — The Problem
**AI in EdTech is a black box. Everyone loses.**

Three columns:
- 🎓 Learner: "Am I at risk? I don't know why."
- 👩‍🏫 Instructor: "Can I trust this? I can't verify it."
- 🏫 Platform: "Is our model fair? We have no audit trail."

Key stat: 89% of learners who receive personalized recommendations don't understand why they were given (EdTech Research 2023).

---

### Slide 3 — Our Solution
**LearnOS: The first fully explainable AI learning platform**

Tagline: "Every prediction has a story. Every story has an action."

Four pillars: Predict → Explain → Diagnose → Prescribe

---

### Slide 4 — Architecture Overview
Simple block diagram:
- Learner data → GBT / Concept Bottleneck Model
- SHAP Engine → Multi-layer explanation (Prediction / Feature / Concept)
- DiCE → Counterfactuals
- Action Generator → Prescriptions
- LLM → Narration ONLY (never generation)

Key differentiator callout: **"LLM narrates. The model explains."**

---

### Slide 5 — The 7 MVP Components (checklist)
Show the 7 required components as a visual checklist, each with a one-line description:

✅ Multi-Layer Explanation Engine  
✅ Faithful XAI + Stability Indicator  
✅ What-If Analysis Interface  
✅ Counterfactual Engine  
✅ Dual-Audience Adaptive Explanations  
✅ Explanation Consistency & Tracking  
✅ Action Recommendation Layer  

---

### Slide 6 — Live Demo Highlight
Screenshot of the What-If interface:
- LEFT: Original state (high risk)
- RIGHT: Modified (slider moved for session frequency) → risk drops to 0.31
Caption: "Real model inference. No heuristics."

---

### Slide 7 — Knowledge Brain
Screenshot of the D3 force graph.
Highlight: YouTube video → concept node → connected to existing knowledge.
Caption: "Your learning leaves a footprint. We make it visible and useful."

---

### Slide 8 — Brownie Points (stack)
Visual icons for each implemented brownie point:
- 🔗 Causal DAG (DoWhy)
- 📊 Trust Score (fidelity × stability × completeness)
- 🆚 Multi-model comparison (GBT vs Logistic vs CBM)
- 📉 Drift-aware monitoring (PSI on SHAP distributions)
- 👍 Human-in-the-loop feedback loop
- 🐳 Docker deployed at live URL
- 📦 `pip install learnos-xai` SDK

---

### Slide 9 — Technical Depth
Architecture diagram showing:
- FastAPI × 2 replicas behind Nginx
- Kafka for event streaming
- Redis for caching + WebSocket (What-If live)
- TimescaleDB for explanation time-series
- MLflow for model registry
- Prometheus + Grafana for observability

---

### Slide 10 — The SDK
```python
from learnos_xai import XAIWrapper
wrapper = XAIWrapper(model=your_model, ...)
result = wrapper.explain(instance)
# → SHAP, concepts, counterfactuals, actions, trust score
```
"Bring explainability to ANY sklearn-compatible model in 3 lines."

---

### Slide 11 — Impact
- Any EdTech platform can integrate learnos-xai in < 1 hour
- Instructors gain verifiable, auditable model decisions
- Learners receive personalized, actionable next steps
- Researchers can use the SDK to benchmark XAI methods

---

### Slide 12 — CTA
Live URL: https://learnos.your-domain.com  
GitHub: https://github.com/your-org/learnos  
PyPI: pip install learnos-xai  
Docs: https://learnos.your-domain.com/docs  

Team names + roles

---

## Demo Script (3–5 minutes)

### Scene 1: The Problem (30s)
Open platform without explanations.
"This is what every platform shows you today. A number. No context, no reason, no next step."

### Scene 2: The XAI Card (60s)
Navigate to the main dashboard.
Show a learner with 83% dropout risk.

Point out:
1. **Prediction level**: "83% risk. Model confidence 79%. Trust score: High."
2. **Feature level**: "The waterfall chart shows you exactly which features drove this score. Knowledge gaps are pushing risk UP. Regular sessions are pulling it DOWN."
3. **Concept level**: "Zooming out: Study Consistency is the dominant issue."

Toggle to **Instructor view**: "Watch what happens when I switch to instructor mode — now you see SHAP values, model confidence, stability metrics."

### Scene 3: What-If (60s)
Navigate to What-If.
"What if this learner increases their weekly sessions from 2 to 5?"
Move the sessions slider.
"Watch the right panel — that's the actual model running, not a heuristic. Risk drops to 0.31."

### Scene 4: Counterfactuals + Actions (45s)
Scroll to counterfactual cards.
"Three minimal paths to flip this prediction. The smallest: just close 5 knowledge gaps."

Scroll to action list.
"Five prioritized recommendations. This one has the highest estimated impact: +31% improvement in risk score if the learner completes 3 sessions per week for 2 weeks."

### Scene 5: Knowledge Brain (45s)
Navigate to Knowledge Brain.
"Every YouTube video this learner watched has been turned into a knowledge node. Concepts are connected by semantic similarity. The learner can see exactly where their gaps are — and which concepts to learn next to strengthen their graph."

### Scene 6: Causal DAG (30s)
Navigate to Causal DAG.
"Purple edges are causal — intervening on these features will actually change outcomes. Gray dashed edges are correlational — they're symptoms, not causes. This prevents wasted interventions."

### Scene 7: SDK (30s)
Open terminal.
```bash
pip install learnos-xai
python -c "from learnos_xai import XAIWrapper; print('✅ SDK ready')"
```
"Any developer can add this explainability layer to their own model in minutes. Full documentation at /docs."

### Closing
"LearnOS is the first platform where every prediction has a faithful explanation, every explanation has a verified consistency trail, and every explanation concludes with a specific, model-derived action. The black box is open."

---

## Key Talking Points

### "How is this different from just using SHAP?"
SHAP gives you feature importances. We build three layers on top: concept-level aggregation for non-technical users, counterfactual paths for actionability, and prescriptive recommendations derived directly from those paths — not hard-coded rules. We also track explanation consistency over time and flag when the model's reasoning changes.

### "Couldn't the LLM just make up explanations?"
That's exactly what we prevent. The LLM receives ONLY the pre-computed explanation JSON. It cannot access raw features, model weights, or training data. Its job is translation, not generation. This constraint is architecturally enforced — the LLM endpoint validates that the explanation object is complete before narrating.

### "Is the What-If interface actually running the model?"
Yes. The modified features go through the exact same model pipeline as any other prediction request. They're validated against the feature schema, passed through the GBT, SHAP is recomputed, and the full explanation is regenerated. We enforce a debounce to prevent thrashing, but every result is real model output.

### "How does the knowledge brain affect predictions?"
Two features in the model's input directly reflect the knowledge graph: `concept_graph_density` (how interconnected the learner's knowledge is) and `content_diversity_score` (entropy over concept domains). As the learner watches more videos and reads more papers, these features update and the prediction changes accordingly.
