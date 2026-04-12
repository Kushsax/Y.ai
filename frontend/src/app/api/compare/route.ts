import { NextResponse } from "next/server";

type FeatureContribution = { feature: string; contribution: number };
type ModelView = {
  model: string;
  model_name: string;
  risk: number;
  confidence: number;
  top_features: FeatureContribution[];
};
type DivergenceRow = {
  feature: string;
  pytorch: number;
  xgboost: number;
  sklearn: number;
  spread: number;
  status: string;
};

type ComparePayload = {
  learner_id: string;
  models: ModelView[];
  divergence: DivergenceRow[];
  max_risk_spread: number;
};

function fallbackPayload(): ComparePayload {
  const models: ModelView[] = [
    {
      model: "pytorch",
      model_name: "pytorch_v1.0",
      risk: 0.68,
      confidence: 0.82,
      top_features: [
        { feature: "temporal_inconsistency", contribution: 0.41 },
        { feature: "late_submissions_30d", contribution: 0.28 },
        { feature: "forum_engagement", contribution: -0.15 },
      ],
    },
    {
      model: "xgboost",
      model_name: "xgboost_v1.0",
      risk: 0.84,
      confidence: 0.91,
      top_features: [
        { feature: "late_submissions_30d", contribution: 0.35 },
        { feature: "temporal_inconsistency", contribution: 0.22 },
        { feature: "quiz_average_score", contribution: -0.18 },
      ],
    },
    {
      model: "sklearn",
      model_name: "sklearn_v1.0",
      risk: 0.45,
      confidence: 0.64,
      top_features: [
        { feature: "quiz_average_score", contribution: -0.51 },
        { feature: "late_submissions_30d", contribution: 0.29 },
        { feature: "video_pause_count", contribution: 0.08 },
      ],
    },
  ];

  const divergence: DivergenceRow[] = [
    { feature: "temporal_inconsistency", pytorch: 1, xgboost: 2, sklearn: 5, spread: 4, status: "Divergent" },
    { feature: "late_submissions_30d", pytorch: 2, xgboost: 1, sklearn: 2, spread: 1, status: "Consensus" },
    { feature: "quiz_average_score", pytorch: 4, xgboost: 3, sklearn: 1, spread: 3, status: "Divergent" },
  ];

  const risks = models.map((m) => m.risk);

  return {
    learner_id: "demo_learner",
    models,
    divergence,
    max_risk_spread: Math.max(...risks) - Math.min(...risks),
  };
}

export async function POST() {
  const backend = process.env.BACKEND_API_URL || process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:8000";

  try {
    const res = await fetch(`${backend}/compare/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ learner_id: "demo_learner" }),
      cache: "no-store",
    });

    if (res.ok) {
      const data = (await res.json()) as ComparePayload;
      return NextResponse.json(data);
    }

    // If backend route is missing or down-level, return local fallback.
    return NextResponse.json(fallbackPayload());
  } catch {
    // If backend is unavailable entirely, return local fallback.
    return NextResponse.json(fallbackPayload());
  }
}
