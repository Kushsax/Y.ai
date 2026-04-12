"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { ChevronDown, ChevronUp, Menu, History, X, ExternalLink, Play, FileText } from "lucide-react";

const DOMAINS = {
  "OVERVIEW": [
    { href: "/dashboard", label: "DASHBOARD" },
    { href: "/dashboard/knowledge-brain", label: "KNOWLEDGE" },
    { href: "/dashboard/history", label: "HISTORY" },
  ],
  "CORE AI": [
    { href: "/dashboard/ml-models", label: "ML MODELS" },
    { href: "/dashboard/adaptive-engine", label: "ADAPTIVE ENGINE" },
    { href: "/dashboard/topic-ranking", label: "TOPIC RANKING" },
    { href: "/dashboard/recommendations", label: "RECOMMENDATIONS" },
  ],
  "EXPLAINABILITY (YAI)": [
    { href: "/dashboard/attention", label: "ATTENTION" },
    { href: "/dashboard/timeline", label: "TIMELINE" },
    { href: "/dashboard/causal", label: "CAUSAL DAG" },
    { href: "/dashboard/whatif", label: "WHAT-IF" },
    { href: "/dashboard/feedback", label: "FEEDBACK" },
  ]
};

const INSTRUCTOR_DOMAINS = {
  "MANAGEMENT": [
    { href: "/instructor/cohort", label: "COHORT" },
    { href: "/instructor/student-insights", label: "STUDENT INSIGHTS" },
  ],
  "SYSTEM": [
    { href: "/instructor/drift", label: "MODEL DRIFT" },
  ]
};

function NavDropdown({ title, items, pathname }: { title: string, items: {href: string, label: string}[], pathname: string }) {
  return (
    <div className="nav-dropdown" style={{ position: "relative" }}>
      <div 
        className="nav-dropdown-title"
        style={{
          fontFamily: "var(--font-sans)",
          fontSize: "0.6875rem",
          letterSpacing: "0.15em",
          color: items.some(i => i.href === pathname) ? "var(--accent-gold)" : "var(--text-secondary)",
          cursor: "pointer",
          padding: "10px 0",
          fontWeight: items.some(i => i.href === pathname) ? 700 : 400,
          display: "flex",
          alignItems: "center",
          gap: "4px"
        }}
      >
        {title} <ChevronDown size={10} />
      </div>
      <div className="nav-dropdown-content" style={{
        position: "absolute",
        top: "100%",
        left: 0,
        backgroundColor: "var(--bg-card)",
        border: "1px solid var(--border-default)",
        minWidth: "180px",
        display: "none",
        flexDirection: "column",
        boxShadow: "var(--shadow-lg)",
        padding: "8px 0"
      }}>
        {items.map(item => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                fontFamily: "var(--font-sans)",
                fontSize: "0.625rem",
                letterSpacing: "0.1em",
                color: isActive ? "var(--accent-gold)" : "var(--text-secondary)",
                textDecoration: "none",
                padding: "10px 16px",
                fontWeight: isActive ? 700 : 400,
                whiteSpace: "nowrap"
              }}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isInstructor, setIsInstructor] = useState(false);

  useEffect(() => {
    setIsInstructor(localStorage.getItem("y_ai_role") === "instructor");
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("http://localhost:5005/auth/logout", { method: "POST" });
      router.push("/login");
    } catch (e) {
      console.error(e);
      router.push("/login"); // Force anyway
    }
  };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "var(--bg-primary)" }}>
      <style dangerouslySetInnerHTML={{__html: `
        .nav-dropdown:hover .nav-dropdown-content { display: flex !important; }
        .nav-dropdown-content a:hover { background: var(--bg-hover); color: var(--text-primary) !important; }
      `}} />
      
      <header className="dashboard-header" style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "16px 48px",
        borderBottom: "1px solid var(--border-default)",
        backgroundColor: "var(--bg-card)",
        position: "sticky",
        top: 0,
        zIndex: 50
      }}>
        {/* LOGO */}
        <Link href="/" className="dashboard-logo" style={{ textDecoration: "none", display: "flex", alignItems: "baseline", gap: "8px" }}>
          <span style={{ fontFamily: "var(--font-sans)", letterSpacing: "0.15em", color: "var(--text-primary)", fontWeight: 700, fontSize: "1.25rem" }}>
            y.ai
          </span>
          <span style={{ fontFamily: "var(--font-serif)", letterSpacing: "0.2em", color: "var(--accent-gold)", fontWeight: 400, fontSize: "1rem" }}>
            PLATFORM
          </span>
        </Link>

        {/* NAVIGATION */}
        <nav style={{ display: "flex", gap: "24px", alignItems: "center" }}>
          
          {/* Desktop Domains */}
          <div className="desktop-only" style={{ display: "flex", gap: "24px", alignItems: "center" }}>
            {Object.entries(isInstructor ? INSTRUCTOR_DOMAINS : DOMAINS).map(([domain, items]) => (
              <NavDropdown key={domain} title={domain} items={items} pathname={pathname} />
            ))}
          </div>

          {/* Mobile Dropdown */}
          <div className="mobile-only" style={{ position: "relative" }}>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              style={{
                fontFamily: "var(--font-sans)", fontSize: "0.6875rem", letterSpacing: "0.15em",
                backgroundColor: "transparent", color: "var(--text-primary)",
                border: "1px solid var(--border-default)", padding: "8px 16px",
                cursor: "pointer", fontWeight: 600, display: "flex", alignItems: "center", gap: "8px"
              }}
            >
              MENU {mobileMenuOpen ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            </button>

            {mobileMenuOpen && (
              <div style={{
                position: "absolute", top: "calc(100% + 8px)", right: 0,
                backgroundColor: "var(--bg-card)", border: "1px solid var(--border-default)",
                display: "flex", flexDirection: "column", minWidth: "220px", zIndex: 100,
                boxShadow: "var(--shadow-lg)", maxHeight: "70vh", overflowY: "auto"
              }}>
                {Object.entries(isInstructor ? INSTRUCTOR_DOMAINS : DOMAINS).map(([domain, items]) => (
                  <div key={domain} style={{ borderBottom: "1px solid var(--border-subtle)", paddingBottom: "8px" }}>
                    <div style={{
                      fontFamily: "var(--font-sans)", fontSize: "0.5rem", letterSpacing: "0.2em",
                      color: "var(--text-muted)", padding: "12px 20px 4px 20px", fontWeight: 700
                    }}>
                      {domain}
                    </div>
                    {items.map(item => {
                      const isActive = pathname === item.href;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileMenuOpen(false)}
                          style={{
                            fontFamily: "var(--font-sans)", fontSize: "0.6875rem", letterSpacing: "0.15em",
                            color: isActive ? "var(--accent-gold)" : "var(--text-secondary)",
                            padding: "8px 20px", textDecoration: "none", fontWeight: isActive ? 700 : 400,
                            display: "block"
                          }}
                        >
                          {item.label}
                        </Link>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
            <Link 
              href="/dashboard/history"
              style={{
                background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
                color: "var(--text-secondary)", padding: "8px", borderRadius: "8px", cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s ease",
                textDecoration: "none"
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.borderColor = "var(--accent-gold)";
                e.currentTarget.style.color = "var(--accent-gold)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
                e.currentTarget.style.color = "var(--text-secondary)";
              }}
            >
              <History size={18} />
            </Link>

            <button onClick={handleLogout} style={{
              fontFamily: "var(--font-sans)", fontSize: "0.6875rem", letterSpacing: "0.15em",
              backgroundColor: "transparent", color: "var(--accent-gold)", border: "1px solid var(--accent-gold)",
              padding: "8px 20px", textDecoration: "none", fontWeight: 600, cursor: "pointer",
              transition: "all 0.2s ease", borderRadius: "2px"
            }}>
              LOGOUT
            </button>
          </div>
        </nav>
      </header>

      {/* --- MAIN CONTENT --- */}
      <main className="dashboard-main" style={{ padding: "48px", maxWidth: "1600px", margin: "0 auto" }}>
        {children}
      </main>
    </div>
  );
}
