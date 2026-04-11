"use client";
import Link from "next/link";

export default function LandingPage() {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#fff", padding: "48px 24px" }}>
      <div style={{ textAlign: "center", maxWidth: "720px" }}>
        <div style={{ fontSize: "4rem", marginBottom: "16px" }}>🧠</div>
        <h1 style={{ fontSize: "3.5rem", fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.1, color: "#0a0a0a" }}>
          Learn<span style={{ color: "#7c3aed" }}>OS</span>
        </h1>
        <p style={{ fontSize: "1.25rem", color: "#525252", marginTop: "16px", lineHeight: 1.7 }}>
          Every prediction decomposed. Every explanation narrated. Every action made clear.
        </p>
        <p style={{ fontSize: "0.9375rem", color: "#8a8a8a", marginTop: "8px" }}>
          The explainable AI learning platform that makes intelligence transparent.
        </p>

        <div style={{ display: "flex", gap: "12px", justifyContent: "center", marginTop: "40px" }}>
          <Link href="/dashboard" style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "12px 28px", background: "#0a0a0a", color: "#fff", borderRadius: "8px", fontWeight: 600, fontSize: "0.9375rem", textDecoration: "none", transition: "opacity 0.15s" }}>
            Open Dashboard →
          </Link>
          <Link href="/login" style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "12px 28px", background: "transparent", color: "#0a0a0a", border: "1px solid #d4d4d4", borderRadius: "8px", fontWeight: 500, fontSize: "0.9375rem", textDecoration: "none" }}>
            Sign In
          </Link>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "24px", marginTop: "64px", textAlign: "left" }}>
          {[
            { icon: "📊", title: "XAI Engine", desc: "SHAP, LIME, DiCE counterfactuals with trust scoring" },
            { icon: "🕸️", title: "Knowledge Brain", desc: "Zettelkasten graph from your YouTube learning history" },
            { icon: "🔄", title: "MLOps Pipeline", desc: "Periodic fetch, classify, cluster, and graph generation" },
          ].map((item) => (
            <div key={item.title} className="card" style={{ padding: "24px" }}>
              <div style={{ fontSize: "1.5rem", marginBottom: "8px" }}>{item.icon}</div>
              <h3 style={{ fontSize: "0.9375rem", fontWeight: 600 }}>{item.title}</h3>
              <p style={{ fontSize: "0.8125rem", color: "#8a8a8a", marginTop: "4px" }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
