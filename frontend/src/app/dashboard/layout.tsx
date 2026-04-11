"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: "◉" },
  { href: "/dashboard/knowledge-brain", label: "Knowledge Brain", icon: "🧠" },
  { href: "/dashboard/whatif", label: "What-If", icon: "⚡" },
  { href: "/dashboard/timeline", label: "Timeline", icon: "📊" },
  { href: "/dashboard/compare", label: "Compare Models", icon: "⚖️" },
  { href: "/dashboard/causal", label: "Causal DAG", icon: "🔗" },
];

const INSTRUCTOR_ITEMS = [
  { href: "/instructor/cohort", label: "Cohort View", icon: "👥" },
  { href: "/instructor/drift", label: "Drift Monitor", icon: "📡" },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <span style={{ fontSize: "1.5rem" }}>🧠</span>
          <span>LearnOS</span>
        </div>

        <nav className="sidebar-nav">
          <div style={{ fontSize: "0.6875rem", fontWeight: 600, color: "#525252", textTransform: "uppercase", letterSpacing: "0.1em", padding: "8px 16px", marginTop: "8px" }}>
            Learning
          </div>
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-link ${pathname === item.href ? "active" : ""}`}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}

          <div style={{ fontSize: "0.6875rem", fontWeight: 600, color: "#525252", textTransform: "uppercase", letterSpacing: "0.1em", padding: "8px 16px", marginTop: "24px" }}>
            Instructor
          </div>
          {INSTRUCTOR_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-link ${pathname === item.href ? "active" : ""}`}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div style={{ borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: "16px", marginTop: "auto" }}>
          <div style={{ fontSize: "0.75rem", color: "#8a8a8a" }}>LearnOS v1.0</div>
          <div style={{ fontSize: "0.6875rem", color: "#525252" }}>Explainable AI Platform</div>
        </div>
      </aside>

      <main className="main-content">
        {children}
      </main>
    </div>
  );
}
