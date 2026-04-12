"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type FeatureContribution = { feature: string; contribution: number };
type ModelView = {
	model: string;
	model_name: string;
	risk: number;
	confidence: number;
	top_features: FeatureContribution[];
	raw?: {
		outputs?: {
			dropout_risk_score?: number;
			mastery_probability?: number;
			engagement_forecast_7d?: number;
		};
	};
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

const API_BASE = process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:8000";

function toTitle(value: string): string {
	return value.replace(/_/g, " ");
}

function RiskBadge({ risk }: { risk: number }) {
	const level = risk > 0.7 ? "high" : risk > 0.5 ? "medium" : "low";
	const label = `${(risk * 100).toFixed(1)}% Risk`;
	return <span className={`badge badge-risk-${level}`}>{label}</span>;
}

function ModelCard({ model }: { model: ModelView }) {
	const shortName = model.model_name.replace("_v1.0", "").toUpperCase();
	const mastery = model.raw?.outputs?.mastery_probability;
	const engagement = model.raw?.outputs?.engagement_forecast_7d;

	return (
		<div className="card" style={{ minHeight: "320px" }}>
			<div className="card-header" style={{ marginBottom: "12px" }}>
				<div>
					<div className="card-title">{shortName}</div>
					<div className="card-subtitle">{model.model}</div>
				</div>
				<RiskBadge risk={model.risk} />
			</div>

			<div style={{ display: "flex", gap: "20px", marginBottom: "14px" }}>
				<div>
					<div className="text-mono" style={{ color: "var(--accent-gold)", fontWeight: 700 }}>
						{(model.confidence * 100).toFixed(1)}%
					</div>
					<div style={{ fontSize: "0.6875rem", color: "var(--text-tertiary)", letterSpacing: "0.08em" }}>
						CONFIDENCE
					</div>
				</div>
				<div>
					<div className="text-mono" style={{ color: "var(--text-secondary)", fontWeight: 700 }}>
						{mastery !== undefined ? `${(mastery * 100).toFixed(1)}%` : "N/A"}
					</div>
					<div style={{ fontSize: "0.6875rem", color: "var(--text-tertiary)", letterSpacing: "0.08em" }}>
						MASTERY
					</div>
				</div>
				<div>
					<div className="text-mono" style={{ color: "var(--text-secondary)", fontWeight: 700 }}>
						{engagement !== undefined ? `${(engagement * 100).toFixed(1)}%` : "N/A"}
					</div>
					<div style={{ fontSize: "0.6875rem", color: "var(--text-tertiary)", letterSpacing: "0.08em" }}>
						ENGAGEMENT 7D
					</div>
				</div>
			</div>

			<div style={{ fontSize: "0.75rem", color: "var(--text-tertiary)", marginBottom: "8px", letterSpacing: "0.1em" }}>
				TOP FACTORS
			</div>
			<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
				{model.top_features.map((item) => (
					<div key={`${model.model}-${item.feature}`} style={{ display: "flex", justifyContent: "space-between", gap: "8px" }}>
						<span style={{ fontSize: "0.8125rem", color: "var(--text-secondary)" }}>{toTitle(item.feature)}</span>
						<span className="text-mono" style={{ color: item.contribution > 0 ? "var(--risk-medium)" : "var(--text-secondary)" }}>
							{item.contribution > 0 ? "+" : ""}
							{item.contribution.toFixed(3)}
						</span>
					</div>
				))}
			</div>
		</div>
	);
}

export default function ComparePage() {
	const [payload, setPayload] = useState<ComparePayload | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [isInstructor, setIsInstructor] = useState(false);

	useEffect(() => {
		setIsInstructor(localStorage.getItem("y_ai_role") === "instructor");
	}, []);

	useEffect(() => {
		const fetchCompare = async () => {
			try {
				const res = await fetch("/api/compare", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ learner_id: "demo_learner" }),
				});

				if (!res.ok) {
					throw new Error(`Compare API failed (${res.status})`);
				}

				const data = (await res.json()) as ComparePayload;
				setPayload(data);
			} catch (e) {
				setError(e instanceof Error ? e.message : "Unknown error");
			} finally {
				setIsLoading(false);
			}
		};

		fetchCompare();
	}, []);

	if (isLoading) {
		return <div style={{ padding: "32px", color: "var(--accent-gold)" }}>Loading model comparison...</div>;
	}

	if (!isInstructor) {
		return (
			<div className="card" style={{ maxWidth: "720px", margin: "24px auto", textAlign: "center" }}>
				<div className="card-title" style={{ marginBottom: "8px" }}>Instructor Access Only</div>
				<p style={{ color: "var(--text-secondary)", marginBottom: "16px" }}>
					Multi-model comparison is available only from the instructor dashboard.
				</p>
				<Link
					href="/dashboard"
					style={{
						textDecoration: "none",
						border: "1px solid var(--accent-gold)",
						color: "var(--accent-gold)",
						padding: "8px 14px",
						fontSize: "0.75rem",
						letterSpacing: "0.08em",
						textTransform: "uppercase",
					}}
				>
					Back to Dashboard
				</Link>
			</div>
		);
	}

	if (error || !payload) {
		return <div style={{ padding: "32px", color: "var(--risk-high)" }}>Compare page unavailable: {error || "No data"}</div>;
	}

	return (
		<div className="animate-in">
			<h1>Multi-Model Comparison</h1>
			<p style={{ fontSize: "0.875rem", marginBottom: "24px", color: "var(--text-secondary)" }}>
				Head-to-head comparison across PyTorch, XGBoost, and Sklearn inference outputs on the same learner telemetry.
			</p>

			<div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "16px", marginBottom: "20px" }}>
				{payload.models.map((m) => (
					<ModelCard key={m.model} model={m} />
				))}
			</div>

			<div className="card">
				<div className="card-header">
					<div className="card-title">Disagreement Matrix</div>
					<span className="badge" style={{ border: "1px solid var(--accent-gold)", color: "var(--accent-gold)" }}>
						{(payload.max_risk_spread * 100).toFixed(1)}% Max Risk Spread
					</span>
				</div>

				<div className="table-responsive" style={{ overflowX: "auto", width: "100%" }}>
					<table className="data-table">
						<thead>
							<tr>
								<th>Feature</th>
								<th>PyTorch Rank</th>
								<th>XGBoost Rank</th>
								<th>Sklearn Rank</th>
								<th>Status</th>
							</tr>
						</thead>
						<tbody>
							{payload.divergence.map((row) => {
								const status = row.status;
								return (
									<tr key={row.feature}>
										<td style={{ fontWeight: 500 }}>{toTitle(row.feature)}</td>
										<td className="text-mono">#{row.pytorch}</td>
										<td className="text-mono">#{row.xgboost}</td>
										<td className="text-mono">#{row.sklearn}</td>
										<td>
											<span
												className="badge"
												style={{
													border: "1px solid var(--border-default)",
													color:
														status === "Divergent"
															? "var(--risk-high)"
															: status === "Monitor"
															? "var(--risk-medium)"
															: "var(--text-secondary)",
												}}
											>
												{status}
											</span>
										</td>
									</tr>
								);
							})}
						</tbody>
					</table>
				</div>
			</div>
		</div>
	);
}

