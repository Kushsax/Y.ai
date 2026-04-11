"use client";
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

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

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
      <header style={{ 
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
        <Link href="/" style={{ textDecoration: "none", display: "flex", alignItems: "baseline", gap: "8px" }}>
          <span style={{ fontFamily: "var(--font-sans)", letterSpacing: "0.15em", color: "var(--text-primary)", fontWeight: 700, fontSize: "1.25rem" }}>
            y.ai
          </span>
          <span style={{ fontFamily: "var(--font-serif)", letterSpacing: "0.2em", color: "var(--accent-gold)", fontWeight: 400, fontSize: "1rem" }}>
            PLATFORM
          </span>
        </Link>

        {/* NAVIGATION */}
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
          </Link>

          <button onClick={handleLogout} style={{
            fontFamily: "var(--font-sans)",
            fontSize: "0.6875rem",
            letterSpacing: "0.15em",
            backgroundColor: "transparent",
            color: "var(--accent-gold)",
            border: "1px solid var(--accent-gold)",
            padding: "8px 20px",
            textDecoration: "none",
            fontWeight: 600,
            cursor: "pointer",
            transition: "all 0.2s ease",
          }}>
            LOGOUT
          </button>
        </nav>
      </header>

      {/* ─── MAIN CONTENT ─── */}
      <main style={{ padding: "48px", maxWidth: "1600px", margin: "0 auto" }}>
        {children}
      </main>
    </div>
  );
}
