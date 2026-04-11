# Causal Inference & Advanced XAI

## Causal DAG Layer

### Overview

Most XAI systems surface correlational feature importance. LearnOS goes further: we build a **causal DAG** over learner features and annotate each SHAP contribution as either causal (intervention-worthy) or merely correlational (diagnostic only).

> "Increasing session duration will reduce dropout risk" (causal)  
> vs  
> "Low quiz scores correlate with dropout" (correlational — low scores may be a symptom, not a cause)

---

## DoWhy Integration

```python
# backend/app/xai/causal.py
import dowhy
from dowhy import CausalModel
import networkx as nx

class CausalDAGEngine:
    """
    Discovers and reasons over causal structure in learner features.
    
    Two modes:
    1. Structure learning: discover DAG from data (PC algorithm)
    2. Expert knowledge: inject known causal edges (e.g. streak → engagement)
    """
    
    # Known causal edges (domain knowledge injected)
    KNOWN_EDGES = [
        ("streak_days", "sessions_last_7_days"),       # habit → sessions
        ("topics_mastered", "avg_quiz_score"),          # mastery → performance  
        ("knowledge_gap_count", "help_requests"),       # gaps → help-seeking
        ("content_diversity", "knowledge_gap_count"),  # diversity → fewer gaps
        # Outcome edges
        ("sessions_last_7_days", "dropout_risk"),
        ("avg_quiz_score", "dropout_risk"),
        ("peer_interaction_score", "dropout_risk"),
    ]
    
    def build_dag(self, data: pd.DataFrame) -> nx.DiGraph:
        """
        Hybrid approach:
        1. Start with known causal edges (expert knowledge)
        2. Learn additional structure with PC algorithm (causal-learn)
        3. Merge: keep known edges, add discovered edges that don't conflict
        """
        # Step 1: Expert graph
        G = nx.DiGraph()
        G.add_edges_from(self.KNOWN_EDGES)
        
        # Step 2: Data-driven discovery (PC algorithm)
        from causallearn.search.ConstraintBased.PC import pc
        cg = pc(data.values, alpha=0.05, indep_test="fisherz")
        
        # Step 3: Merge (expert edges take priority)
        for edge in cg.G.edges():
            src = data.columns[edge[0]]
            tgt = data.columns[edge[1]]
            if not G.has_edge(tgt, src):  # no conflicts with expert edges
                G.add_edge(src, tgt, discovered=True)
        
        return G
    
    def compute_ate(
        self, 
        data: pd.DataFrame,
        treatment: str,
        outcome: str = "dropout_risk",
        dag: nx.DiGraph = None,
    ) -> CausalEffect:
        """
        Compute Average Treatment Effect using DoWhy.
        E[Y | do(X=x+1)] - E[Y | do(X=x)]
        """
        if dag is None:
            dag = self.build_dag(data)
        
        model = CausalModel(
            data=data,
            treatment=treatment,
            outcome=outcome,
            graph=nx.to_directed(dag),
        )
        
        # Identify causal effect
        identified_estimand = model.identify_effect(proceed_when_unidentifiable=True)
        
        # Estimate (linear regression + propensity score weighting)
        estimate = model.estimate_effect(
            identified_estimand,
            method_name="backdoor.linear_regression",
        )
        
        # Refutation check
        refutation = model.refute_estimate(
            identified_estimand, estimate,
            method_name="random_common_cause"
        )
        
        return CausalEffect(
            treatment=treatment,
            outcome=outcome,
            ate=estimate.value,
            confidence_interval=estimate.get_confidence_intervals(),
            is_significant=abs(estimate.value) > estimate.get_standard_error() * 1.96,
            refutation_p_value=refutation.new_effect,
            identification_method=str(identified_estimand),
        )
    
    def annotate_shap_causality(
        self,
        shap_values: dict[str, float],
        dag: nx.DiGraph,
        outcome: str = "dropout_risk",
    ) -> dict[str, FeatureAnnotation]:
        """
        For each SHAP-ranked feature, annotate as:
        - "causal": direct ancestor of outcome in DAG
        - "mediated": affects outcome through intermediary
        - "correlational": no causal path to outcome
        """
        ancestors = nx.ancestors(dag, outcome) if outcome in dag else set()
        
        annotations = {}
        for feature, shap_val in shap_values.items():
            if feature in dag:
                if dag.has_edge(feature, outcome):
                    annotation_type = "causal"
                elif feature in ancestors:
                    annotation_type = "mediated"
                    mediators = list(nx.all_simple_paths(dag, feature, outcome))[0][1:-1]
                    annotation_type = f"mediated_via_{'+'.join(mediators)}"
                else:
                    annotation_type = "correlational"
            else:
                annotation_type = "unknown"
            
            annotations[feature] = FeatureAnnotation(
                feature=feature,
                shap_value=shap_val,
                causality_type=annotation_type,
                actionability="high" if annotation_type == "causal" else 
                              "medium" if "mediated" in annotation_type else "low",
            )
        
        return annotations
```

---

## SEM (Structural Equation Modeling)

```python
# For interpretable path analysis on learner features

class SEMModel:
    """
    Fits a linear SEM to quantify direct and indirect effects.
    Uses semopy (Python SEM library).
    """
    
    MODEL_SPEC = """
    # Measurement model (latent constructs)
    study_habit =~ sessions_last_7_days + streak_days + avg_session_duration_min
    performance  =~ avg_quiz_score + topics_mastered + quiz_completion_rate
    engagement   =~ video_rewatch_rate + note_taking_frequency + peer_interaction_score
    
    # Structural model (causal paths)
    engagement   ~ study_habit
    performance  ~ study_habit + engagement
    dropout_risk ~ performance + engagement + knowledge_gap_count
    """
    
    def fit(self, data: pd.DataFrame) -> SEMResults:
        import semopy
        model = semopy.Model(self.MODEL_SPEC)
        model.fit(data)
        return SEMResults(
            path_coefficients=model.inspect(),
            fit_indices={
                "CFI": model.calc_stats()["CFI"],
                "RMSEA": model.calc_stats()["RMSEA"],
                "chi2_p": model.calc_stats()["p-value"],
            },
            latent_scores=model.predict(data),
        )
```

---

## GNN Explanations (GNNExplainer)

```python
# For the EGNN learner-concept graph model

from torch_geometric.explain import Explainer, GNNExplainer

class GNNExplanationEngine:
    """
    Explains which concept nodes and edges in the learner's knowledge
    graph drove the GNN recommendation.
    
    Output: subgraph mask — "these 5 concept nodes most influenced
    the recommendation for Linear Algebra: Eigenvalues"
    """
    
    def explain_recommendation(
        self,
        model: EquivariantGNN,
        learner_graph: Data,
        target_concept_node: int,
    ) -> GNNExplanation:
        
        explainer = Explainer(
            model=model,
            algorithm=GNNExplainer(epochs=200, lr=0.01),
            explanation_type="model",
            node_mask_type="attributes",
            edge_mask_type="object",
            model_config={
                "mode": "regression",
                "task_level": "node",
                "return_type": "raw",
            },
        )
        
        explanation = explainer(
            learner_graph.x,
            learner_graph.edge_index,
            index=target_concept_node,
        )
        
        # Top-5 influential concept nodes
        top_nodes = explanation.node_mask.topk(5).indices.tolist()
        top_edges = explanation.edge_mask.topk(10).indices.tolist()
        
        return GNNExplanation(
            target_concept=CONCEPT_NAMES[target_concept_node],
            influential_concepts=[CONCEPT_NAMES[n] for n in top_nodes],
            influential_connections=self.describe_edges(top_edges, learner_graph),
            subgraph_visualization=explanation.visualize_graph(),
        )
```

---

## Integrated Gradients (Neural Model Support)

```python
# For PyTorch models (e.g. Concept Bottleneck Model, EGNN)
from captum.attr import IntegratedGradients, NoiseTunnel, visualization

class IntegratedGradientsEngine:
    """
    Computes IG attributions for neural models.
    Falls back to this from SHAP when model is not tree-based.
    """
    
    def compute_attributions(
        self,
        model: nn.Module,
        instance: torch.Tensor,
        baseline: torch.Tensor,
        target_class: int = 1,
        n_steps: int = 300,
    ) -> IGExplanation:
        
        ig = IntegratedGradients(model)
        
        # NoiseTunnel for smoother gradients (SmoothGrad variant)
        nt = NoiseTunnel(ig)
        attributions = nt.attribute(
            instance,
            nt_type="smoothgrad_sq",
            stdevs=0.02,
            nt_samples=10,
            baselines=baseline,
            target=target_class,
            n_steps=n_steps,
            internal_batch_size=64,
        )
        
        # Convergence delta (measures integration error)
        _, delta = ig.attribute(
            instance, baseline, target=target_class,
            n_steps=n_steps, return_convergence_delta=True
        )
        
        return IGExplanation(
            attributions=attributions.squeeze().detach().numpy(),
            feature_names=FEATURE_NAMES,
            convergence_delta=delta.item(),  # lower = more accurate
            stability_score=self.compute_stability(model, instance),
        )
```

---

## Causal DAG Visualization Data

```python
# API endpoint returns this for react-flow rendering

def dag_to_react_flow(
    dag: nx.DiGraph,
    shap_values: dict[str, float],
    causal_annotations: dict[str, FeatureAnnotation],
) -> ReactFlowDAG:
    
    nodes = []
    for node in dag.nodes():
        nodes.append({
            "id": node,
            "type": "causalNode",
            "data": {
                "label": FEATURE_LABELS.get(node, node),
                "shap_value": shap_values.get(node, 0.0),
                "causality_type": causal_annotations.get(node, {}).get("causality_type"),
                "actionability": causal_annotations.get(node, {}).get("actionability"),
                "ate": None,  # filled by async ATE computation
            },
            "position": nx.spring_layout(dag)[node],  # initial layout
        })
    
    edges = []
    for src, tgt, data in dag.edges(data=True):
        edges.append({
            "id": f"{src}->{tgt}",
            "source": src,
            "target": tgt,
            "type": "causal" if not data.get("discovered") else "correlational",
            "animated": causal_annotations.get(src, {}).get("actionability") == "high",
            "style": {
                "stroke": "#7F77DD" if not data.get("discovered") else "#888780",
                "strokeDasharray": "5,5" if data.get("discovered") else None,
            },
        })
    
    return ReactFlowDAG(nodes=nodes, edges=edges)
```
