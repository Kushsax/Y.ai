"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import dynamic from "next/dynamic";

const KnowledgeGraph = dynamic(() => import("./KnowledgeGraph"), { 
  ssr: false, 
  loading: () => <div style={{width: '100%', height: '100%', background: '#060609', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#d4af37'}}>Initializing Knowledge Graph...</div> 
});

export function InstructorDashboard() {
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null);

  const students = [
      { id: "S101", name: "Satyam Pandey", risk: 0.1, completion: 80, trust: 0.95, status: "low" },
      { id: "S102", name: "Shiven Shetty", risk: 0.45, completion: 55, trust: 0.88, status: "medium" },
      { id: "S103", name: "Kushagra Saxena", risk: 0.85, completion: 20, trust: 0.76, status: "high" },
      { id: "S104", name: "Ayush Shukla", risk: 0.05, completion: 95, trust: 0.98, status: "low" },
  ];

  return (
    <div style={{
      minHeight: "100vh",
      backgroundColor: "var(--bg-primary)",
      color: "var(--text-primary)",
      padding: "48px",
      fontFamily: "var(--font-sans)",
      paddingTop: "24px" // Account for the layout shell
    }}>

      {/* HEADER SECTION */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "48px" }}>
        <div>
          <div style={{ fontSize: "0.625rem", letterSpacing: "0.3em", color: "var(--accent-gold)", textTransform: "uppercase", marginBottom: "16px" }}>
            Faculty Control Terminal
          </div>
          <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "2.5rem", margin: 0, fontWeight: 300, color: "var(--text-primary)", letterSpacing: "0.05em" }}>
            Cohort Overview
          </h1>
        </div>
        <div style={{ display: "flex", gap: "24px", color: "rgba(255,255,255,0.6)", fontSize: "0.875rem" }}>
          <div>Active Students: <strong style={{ color: "#fff" }}>124</strong></div>
          <div>System Health: <strong style={{ color: "var(--accent-gold)" }}>Optimal</strong></div>
          <Link
            href="/dashboard/compare"
            style={{
              color: "var(--accent-gold)",
              textDecoration: "none",
              border: "1px solid rgba(212,175,55,0.45)",
              padding: "6px 10px",
              fontSize: "0.75rem",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
            }}
          >
            Compare Models
          </Link>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.5fr", gap: "48px" }}>
        
        {/* LEFT COLUMN: Cohort Mastery Matrix */}
        <div className="card glass-panel animate-fade-in" style={{ display: "flex", flexDirection: "column" }}>
          <h2 className="card-title">Predictive Risk Matrix</h2>
          <div className="card-subtitle" style={{ marginBottom: "24px" }}>Select a student for XAI deep dive</div>
          
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.875rem" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(212,175,55,0.2)", textAlign: "left" }}>
                <th style={{ padding: "12px 16px", color: "var(--accent-gold)", fontWeight: 500, letterSpacing: "0.1em", textTransform: "uppercase", fontSize: "0.6875rem" }}>Student Name</th>
                <th style={{ padding: "12px 16px", color: "var(--accent-gold)", fontWeight: 500, letterSpacing: "0.1em", textTransform: "uppercase", fontSize: "0.6875rem" }}>Risk Level</th>
                <th style={{ padding: "12px 16px", color: "var(--accent-gold)", fontWeight: 500, letterSpacing: "0.1em", textTransform: "uppercase", fontSize: "0.6875rem" }}>Mastery</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student, i) => (
                <tr 
                  key={student.id} 
                  onClick={() => setSelectedStudent(student.id)}
                  style={{ 
                    borderBottom: "1px solid rgba(255,255,255,0.05)",
                    cursor: "pointer",
                    backgroundColor: selectedStudent === student.id ? "rgba(212,175,55,0.1)" : "transparent",
                    transition: "background 0.2s"
                  }}
                  onMouseOver={(e) => {
                    if (selectedStudent !== student.id) e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.03)"
                  }}
                  onMouseOut={(e) => {
                    if (selectedStudent !== student.id) e.currentTarget.style.backgroundColor = "transparent"
                  }}
                >
                  <td style={{ padding: "16px" }}>{student.name} <span style={{ opacity: 0.5, marginLeft: 8, fontSize: "0.75rem" }}>{student.id}</span></td>
                  <td style={{ padding: "16px" }}>
                    <span className={`badge badge-risk-${student.status}`}>{student.status.toUpperCase()} {(student.risk * 100).toFixed(0)}%</span>
                  </td>
                  <td style={{ padding: "16px" }}>{student.completion}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* RIGHT COLUMN: Interactive Details & Interventions */}
        {selectedStudent ? (() => {
          const s = students.find(x => x.id === selectedStudent)!;
          return (
            <div className="card glass-panel animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "32px", animationDelay: "0.1s" }}>
              {/* Student Header */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "1px solid rgba(212,175,55,0.2)", paddingBottom: "24px" }}>
                <div>
                  <h2 className="card-title" style={{ marginBottom: "8px" }}>Deep Dive: {s.name}</h2>
                  <div className="card-subtitle">AI Recommendation Engine & Insights</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: "2rem", fontFamily: "var(--font-serif)", color: "var(--accent-gold)", lineHeight: 1 }}>
                    {(s.trust * 100).toFixed(0)}%
                  </div>
                  <div style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.1em", opacity: 0.6, marginTop: "4px" }}>Model Trust</div>
                </div>
              </div>

              {/* What-If & XAI Engine */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
                {/* AI Reasoning */}
                <div style={{ padding: "24px", background: "rgba(0,0,0,0.3)", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.05)" }}>
                  <h3 style={{ fontSize: "0.875rem", color: "var(--accent-gold)", marginBottom: "16px", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                    Causal Reasons (SHAP)
                  </h3>
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "0.8125rem", color: "rgba(255,255,255,0.8)" }}>
                    {s.risk > 0.7 ? (
                      <>
                        <div style={{ display: "flex", justifyContent: "space-between" }}><span>Skipped Foundational Videos</span> <span className="negative">-45%</span></div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}><span>Fast Playback (2x) Usage</span> <span className="negative">-20%</span></div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}><span>Low Quiz Engagement</span> <span className="negative">-15%</span></div>
                      </>
                    ) : (
                      <>
                        <div style={{ display: "flex", justifyContent: "space-between" }}><span>Completed Prerequisites</span> <span className="positive">+35%</span></div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}><span>High Re-watch Rate (Complex Concepts)</span> <span className="positive">+25%</span></div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}><span>Consistent Pacing</span> <span className="positive">+10%</span></div>
                      </>
                    )}
                  </div>
                </div>

                {/* Intervention Engine */}
                <div style={{ padding: "24px", background: "rgba(212,175,55,0.05)", borderRadius: "12px", border: "1px solid rgba(212,175,55,0.15)", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                  <div>
                    <h3 style={{ fontSize: "0.875rem", color: "var(--accent-gold)", marginBottom: "16px", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                      Intervention Simulator
                    </h3>
                    <p style={{ fontSize: "0.8125rem", color: "rgba(255,255,255,0.6)", lineHeight: 1.5, marginBottom: "16px" }}>
                      Force-assign a recommended foundational path for {s.name} to see predicted mastery improvements.
                    </p>
                  </div>
                  <button 
                    className="badge" 
                    style={{ 
                      background: "none", 
                      border: "1px solid var(--accent-gold)", 
                      color: "var(--accent-gold)", 
                      cursor: "pointer", 
                      padding: "10px 16px", 
                      fontSize: "0.8125rem",
                      textTransform: "uppercase",
                      letterSpacing: "0.1em"
                    }}
                    onClick={() => alert(`Running What-If simulation for ${s.name}... Predicted Risk decrease: 30%. Recommendation Overridden.`)}
                  >
                    Run "What-If" Analysis &rarr;
                  </button>
                </div>
              </div>

              {/* Zettelkasten Snapshot */}
              <div>
                <h3 style={{ fontSize: "0.875rem", color: "var(--text-primary)", marginBottom: "16px", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                  Knowledge Graph Snapshot
                </h3>
                <div style={{ height: "450px", background: "#060609", borderRadius: "12px", overflow: "hidden", position: "relative", border: "1px solid rgba(212,175,55,0.15)" }}>
                  <div style={{ position: "absolute", inset: 0, width: "100%", height: "100%", background: "#060609" }}>
                    <KnowledgeGraph />
                  </div>
                  <div style={{ position: "absolute", bottom: "16px", right: "16px", fontSize: "0.75rem", opacity: 0.5, letterSpacing: "0.1em", color: "#d4af37", zIndex: 10, pointerEvents: "none" }}>
                    LIVE ZETTELKASTEN MAPPING
                  </div>
                </div>
              </div>

            </div>
          );
        })() : (
          <div className="card glass-panel" style={{ display: "flex", alignItems: "center", justifyContent: "center", fontStyle: "italic", opacity: 0.5 }}>
            Select a student from the matrix to view the AI Insights command center.
          </div>
        )}

      </div>
    </div>
  );
}
