"use client";

const COHORT_DATA = [
  { id: "usr_0001", name: "Alex Chen", risk: 0.92, trend: "↗", sessions: 1, quiz: 38, gap: 47, topic: "Foundational_Review" },
  { id: "usr_0042", name: "Maria Garcia", risk: 0.78, trend: "→", sessions: 3, quiz: 55, gap: 22, topic: "Concept_Connections" },
  { id: "usr_0087", name: "James Wilson", risk: 0.65, trend: "↘", sessions: 4, quiz: 62, gap: 18, topic: "Skill_Practice" },
  { id: "usr_0123", name: "Priya Sharma", risk: 0.52, trend: "↘", sessions: 5, quiz: 71, gap: 11, topic: "Skill_Practice" },
  { id: "usr_0156", name: "David Kim", risk: 0.41, trend: "↘", sessions: 5, quiz: 74, gap: 9, topic: "Advanced_Topics" },
  { id: "usr_0189", name: "Sarah Johnson", risk: 0.28, trend: "→", sessions: 6, quiz: 82, gap: 5, topic: "Advanced_Topics" },
  { id: "usr_0201", name: "Tom Brown", risk: 0.15, trend: "↘", sessions: 7, quiz: 91, gap: 2, topic: "Advanced_Topics" },
];

export default function CohortPage() {
  const avgRisk = COHORT_DATA.reduce((s, d) => s + d.risk, 0) / COHORT_DATA.length;
  const atRisk = COHORT_DATA.filter((d) => d.risk > 0.5).length;

  return (
    <div className="animate-in">
      <h1>Cohort Overview</h1>
      <p style={{ fontSize: "0.875rem", marginBottom: "24px" }}>Instructor view — aggregate risk insights and individual learner drill-down</p>

      <div className="card-grid" style={{ marginBottom: "20px" }}>
        {[
          { value: COHORT_DATA.length, label: "Total Learners", color: "var(--text-primary)" },
          { value: atRisk, label: "At Risk (>50%)", color: "var(--risk-high)" },
          { value: `${(avgRisk * 100).toFixed(0)}%`, label: "Avg Risk Score", color: avgRisk > 0.5 ? "var(--risk-high)" : "var(--risk-medium)" },
          { value: "0.78", label: "Avg Trust Score", color: "var(--trust-high)" },
        ].map((s) => (
          <div key={s.label} className="card stat-card">
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-title" style={{ marginBottom: "16px" }}>Learner Risk Table</div>
        <div className="table-responsive" style={{ overflowX: "auto", width: "100%" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Learner</th>
                <th>Risk</th>
                <th>Trend</th>
                <th>Sessions</th>
                <th>Quiz Avg</th>
                <th>Gaps</th>
                <th>Recommendation</th>
              </tr>
            </thead>
            <tbody>
              {COHORT_DATA.map((d) => (
                <tr key={d.id}>
                  <td>
                    <div style={{ fontWeight: 500 }}>{d.name}</div>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-tertiary)" }}>{d.id}</div>
                  </td>
                  <td>
                    <span className={`badge badge-risk-${d.risk > 0.7 ? "high" : d.risk > 0.4 ? "medium" : "low"}`}>
                      {(d.risk * 100).toFixed(0)}%
                    </span>
                  </td>
                  <td style={{ fontSize: "1.25rem" }}>{d.trend}</td>
                  <td className="text-mono">{d.sessions}/wk</td>
                  <td className="text-mono">{d.quiz}%</td>
                  <td className="text-mono">{d.gap}</td>
                  <td>
                    <span style={{ fontSize: "0.75rem", padding: "2px 8px", background: "var(--bg-tertiary)", borderRadius: "var(--radius-full)" }}>
                      {d.topic.replace(/_/g, " ")}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
