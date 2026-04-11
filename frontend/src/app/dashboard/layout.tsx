"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/dashboard", label: "DASHBOARD" },
  { href: "/dashboard/ml-models", label: "ML MODELS" },
  { href: "/dashboard/adaptive-engine", label: "ADAPTIVE ENGINE" },
  { href: "/dashboard/topic-ranking", label: "TOPIC RANKING" },
  { href: "/dashboard/recommendations", label: "RECOMMENDATIONS" },
  { href: "/dashboard/knowledge-brain", label: "KNOWLEDGE" },
];

const YAI_NAV_ITEMS = [
  { href: "/dashboard/attention", label: "ATTENTION" },
  { href: "/dashboard/timeline", label: "TIMELINE" },
  { href: "/dashboard/causal", label: "CAUSAL DAG" },
  { href: "/dashboard/whatif", label: "WHAT-IF" },
  { href: "/dashboard/feedback", label: "FEEDBACK" },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await fetch("http://localhost:5005/auth/logout", { method: "POST" });
      router.push("/login");
    } catch(e) {
      console.error(e);
      router.push("/login"); // Force anyway
    }
  };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "var(--bg-primary)" }}>
      {/* ─── AMS DERIVE STYLE HEADER ─── */}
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
<<<<<<< HEAD
        <nav className="dashboard-nav" style={{ display: "flex", gap: "24px", alignItems: "center" }}>
          <Link 
            href="/dashboard"
            style={{
              fontFamily: "var(--font-sans)", fontSize: "0.6875rem", letterSpacing: "0.15em",
              color: pathname === "/dashboard" ? "var(--accent-gold)" : "var(--text-secondary)",
              textDecoration: "none", fontWeight: pathname === "/dashboard" ? 700 : 400,
              transition: "all 0.2s ease"
            }}
          >
            DASHBOARD
=======
        <nav style={{ display: "flex", gap: "24px", alignItems: "center" }}>
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link 
                key={item.href} 
                href={item.href}
                style={{
                  fontFamily: "var(--font-sans)",
                  fontSize: "0.6875rem",
                  letterSpacing: "0.15em",
                  color: isActive ? "var(--accent-gold)" : "var(--text-secondary)",
                  textDecoration: "none",
                  fontWeight: isActive ? 700 : 400,
                  transition: "all 0.2s ease"
                }}
              >
                {item.label}
              </Link>
            );
          })}

          {/* YAI SDK Nav Separator */}
          <span style={{ width: "1px", height: "16px", background: "var(--border-default)" }} />
          <span style={{ fontFamily: "var(--font-sans)", fontSize: "0.5625rem", letterSpacing: "0.2em", color: "var(--accent-gold)", fontWeight: 700 }}>YAI</span>

          {YAI_NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link 
                key={item.href} 
                href={item.href}
                style={{
                  fontFamily: "var(--font-sans)",
                  fontSize: "0.6875rem",
                  letterSpacing: "0.15em",
                  color: isActive ? "var(--accent-gold)" : "var(--text-secondary)",
                  textDecoration: "none",
                  fontWeight: isActive ? 700 : 400,
                  transition: "all 0.2s ease"
                }}
              >
                {item.label}
              </Link>
            );
          })}

          <Link href="/instructor/cohort" style={{
            fontFamily: "var(--font-sans)",
            fontSize: "0.6875rem",
            letterSpacing: "0.15em",
            backgroundColor: "var(--accent-gold)",
            color: "var(--bg-primary)",
            padding: "8px 24px",
            textDecoration: "none",
            fontWeight: 700,
            transition: "all 0.2s ease",
            marginLeft: "16px"
          }}>
            INSTRUCTOR
>>>>>>> 96e0715 (feat: sdk)
          </Link>

          {/* Desktop-only items */}
          <div className="desktop-only" style={{ display: "flex", gap: "24px", alignItems: "center" }}>
            {NAV_ITEMS.filter(i => i.href !== "/dashboard").map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link 
                  key={item.href} 
                  href={item.href}
                  style={{
                    fontFamily: "var(--font-sans)", fontSize: "0.6875rem", letterSpacing: "0.15em",
                    color: isActive ? "var(--accent-gold)" : "var(--text-secondary)",
                    textDecoration: "none", fontWeight: isActive ? 700 : 400,
                    transition: "all 0.2s ease"
                  }}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link href="/instructor/cohort" style={{
              fontFamily: "var(--font-sans)", fontSize: "0.6875rem", letterSpacing: "0.15em",
              backgroundColor: "var(--accent-gold)", color: "var(--bg-primary)",
              padding: "8px 24px", textDecoration: "none", fontWeight: 700,
              transition: "all 0.2s ease", marginLeft: "16px"
            }}>
              INSTRUCTOR
            </Link>
          </div>

          {/* Mobile dropdown */}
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
              MENU {mobileMenuOpen ? "▲" : "▼"}
            </button>
            
            {mobileMenuOpen && (
              <div style={{
                position: "absolute", top: "calc(100% + 8px)", right: 0,
                backgroundColor: "var(--bg-card)", border: "1px solid var(--border-default)",
                display: "flex", flexDirection: "column", minWidth: "200px", zIndex: 100,
                boxShadow: "var(--shadow-lg)"
              }}>
                {NAV_ITEMS.filter(i => i.href !== "/dashboard").map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link 
                      key={item.href} 
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      style={{
                        fontFamily: "var(--font-sans)", fontSize: "0.6875rem", letterSpacing: "0.15em",
                        color: isActive ? "var(--accent-gold)" : "var(--text-secondary)",
                        padding: "16px 20px", textDecoration: "none", fontWeight: isActive ? 700 : 400,
                        borderBottom: "1px solid var(--border-subtle)"
                      }}
                    >
                      {item.label}
                    </Link>
                  );
                })}
                <Link 
                  href="/instructor/cohort" 
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    fontFamily: "var(--font-sans)", fontSize: "0.6875rem", letterSpacing: "0.15em",
                    color: "var(--accent-gold)", padding: "16px 20px", textDecoration: "none", fontWeight: 700
                  }}
                >
                  INSTRUCTOR
                </Link>
              </div>
            )}
          </div>

          <button onClick={handleLogout} style={{
            fontFamily: "var(--font-sans)", fontSize: "0.6875rem", letterSpacing: "0.15em",
            backgroundColor: "transparent", color: "var(--accent-gold)", border: "1px solid var(--accent-gold)",
            padding: "8px 20px", textDecoration: "none", fontWeight: 600, cursor: "pointer",
            transition: "all 0.2s ease",
          }}>
            LOGOUT
          </button>
        </nav>
      </header>

      {/* ─── MAIN CONTENT ─── */}
      <main className="dashboard-main" style={{ padding: "48px", maxWidth: "1600px", margin: "0 auto" }}>
        {children}
      </main>
    </div>
  );
}
