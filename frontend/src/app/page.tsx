"use client";
import Link from "next/link";

export default function LandingPage() {
  return (
    <div style={{
      minHeight: "100vh",
      backgroundColor: "var(--bg-primary)",
      color: "var(--text-primary)",
      position: "relative",
      overflow: "hidden"
    }}>
      
      {/* ─── AMS DERIVE STYLE HEADER ─── */}
      <header style={{ 
        display: "flex", 
        justifyContent: "space-between", 
        alignItems: "center", 
        padding: "24px 48px",
        position: "relative",
        zIndex: 50
      }}>
        {/* LOGO */}
        <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
          <span style={{ fontFamily: "var(--font-sans)", letterSpacing: "0.15em", color: "var(--text-primary)", fontWeight: 700, fontSize: "1.25rem" }}>
            y.ai
          </span>
          <span style={{ fontFamily: "var(--font-serif)", letterSpacing: "0.2em", color: "var(--accent-gold)", fontWeight: 400, fontSize: "1rem" }}>
            PLATFORM
          </span>
        </div>

        {/* NAVIGATION */}
        <nav style={{ display: "flex", gap: "32px", alignItems: "center" }}>
          <Link href="/dashboard/recommendations" style={{
            fontFamily: "var(--font-sans)",
            fontSize: "0.6875rem",
            letterSpacing: "0.15em",
            color: "var(--accent-gold)",
            textDecoration: "none",
            fontWeight: 600,
            transition: "opacity 0.2s ease"
          }}>
            RECOMMENDATIONS
          </Link>
          
          <Link href="/dashboard/knowledge-brain" style={{
            fontFamily: "var(--font-sans)",
            fontSize: "0.6875rem",
            letterSpacing: "0.15em",
            color: "var(--accent-gold)",
            textDecoration: "none",
            fontWeight: 600,
            transition: "opacity 0.2s ease"
          }}>
            KNOWLEDGE BRAIN
          </Link>

          <Link href="/dashboard" style={{
            fontFamily: "var(--font-sans)",
            fontSize: "0.6875rem",
            letterSpacing: "0.15em",
            backgroundColor: "var(--accent-gold)",
            color: "var(--bg-primary)",
            padding: "10px 24px",
            textDecoration: "none",
            fontWeight: 700,
            transition: "all 0.2s ease",
          }}>
            DASHBOARD
          </Link>
        </nav>
      </header>

      {/* ─── BACKGROUND MESH / GRADIENT ─── */}
      <div style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "radial-gradient(ellipse at 50% 50%, rgba(212, 175, 55, 0.05) 0%, rgba(0, 0, 0, 1) 70%)",
        zIndex: 1,
        pointerEvents: "none"
      }} />

      {/* ─── HERO SECTION ─── */}
      <main style={{
        position: "relative",
        zIndex: 10,
        minHeight: "calc(100vh - 100px)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: "0 24px"
      }}>
        
        <div style={{
          fontFamily: "var(--font-sans)",
          fontSize: "0.625rem",
          letterSpacing: "0.3em",
          color: "rgba(212,175,55,0.7)",
          textTransform: "uppercase",
          marginBottom: "16px"
        }}>
          Explainable AI Platform
        </div>

        <h1 style={{
          fontFamily: "var(--font-serif)",
          fontSize: "6rem",
          fontWeight: 700,
          color: "var(--text-primary)",
          letterSpacing: "0.1em",
          textShadow: "0 0 40px rgba(212, 175, 55, 0.15)",
          marginBottom: "16px",
          lineHeight: 1
        }}>
          y.ai
        </h1>

        <div style={{
          fontFamily: "var(--font-serif)",
          fontSize: "0.875rem",
          letterSpacing: "0.15em",
          color: "var(--accent-gold)",
          textTransform: "uppercase",
          marginBottom: "64px"
        }}>
          EXPLAINABLE AI × PROBABILISTIC REASONING
        </div>

        {/* ─── COUNTDOWN LAYER ─── */}
        <div style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "24px"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div style={{ height: "1px", width: "40px", backgroundColor: "rgba(212,175,55,0.3)" }} />
            <div style={{
              fontFamily: "var(--font-sans)",
              fontSize: "0.625rem",
              letterSpacing: "0.2em",
              color: "var(--text-secondary)",
              textTransform: "uppercase"
            }}>
              Next Cohort Starts In
            </div>
            <div style={{ height: "1px", width: "40px", backgroundColor: "rgba(212,175,55,0.3)" }} />
          </div>

          <div style={{ display: "flex", gap: "32px", color: "var(--text-primary)" }}>
            {[
              { value: "08", label: "DAYS" },
              { value: "03", label: "HOURS" },
              { value: "56", label: "MINUTES" },
              { value: "21", label: "SECONDS" }
            ].map((unit, i, arr) => (
              <div key={unit.label} style={{ display: "flex", alignItems: "baseline", gap: "32px" }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}>
                  <div style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "4rem",
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    textShadow: "0 0 20px rgba(212, 175, 55, 0.1)"
                  }}>
                    {unit.value}
                  </div>
                  <div style={{
                    fontFamily: "var(--font-sans)",
                    fontSize: "0.625rem",
                    letterSpacing: "0.2em",
                    color: "rgba(255,255,255,0.5)"
                  }}>
                    {unit.label}
                  </div>
                </div>
                {i < arr.length - 1 && (
                  <div style={{
                    fontFamily: "var(--font-serif)",
                    fontSize: "2.5rem",
                    color: "var(--accent-gold)",
                    opacity: 0.3,
                    transform: "translateY(-20px)"
                  }}>
                    :
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

      </main>
    </div>
  );
}
