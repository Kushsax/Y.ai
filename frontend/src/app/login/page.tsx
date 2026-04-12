"use client";

import Link from "next/link";
import { Youtube, ChevronLeft } from "lucide-react";

export default function LoginPage() {
  return (
    <div style={{
      minHeight: "100vh",
      backgroundColor: "var(--bg-primary)",
      color: "var(--text-primary)",
      position: "relative",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden"
    }}>
      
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

      {/* ─── HEADER / BACK BUTTON ─── */}
      <nav style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        padding: "32px 48px",
        zIndex: 50,
        display: "flex",
        alignItems: "center"
      }}>
        <Link href="/" style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          color: "rgba(255, 255, 255, 0.5)",
          textDecoration: "none",
          fontFamily: "var(--font-sans)",
          fontSize: "0.75rem",
          letterSpacing: "0.15em",
          fontWeight: 600,
          textTransform: "uppercase",
          transition: "color 0.2s ease"
        }}>
          <ChevronLeft size={16} />
          Return to Home
        </Link>
      </nav>

      {/* ─── LOGIN CARD ─── */}
      <main style={{
        position: "relative",
        zIndex: 10,
        width: "100%",
        maxWidth: "420px",
        padding: "48px",
        background: "rgba(255, 255, 255, 0.02)",
        border: "1px solid rgba(212, 175, 55, 0.15)",
        borderRadius: "16px",
        backdropFilter: "blur(20px)",
        boxShadow: "0 0 50px rgba(212, 175, 55, 0.05)",
        textAlign: "center"
      }}>
        <div style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: "64px",
          height: "64px",
          borderRadius: "50%",
          background: "rgba(212, 175, 55, 0.05)",
          border: "1px solid rgba(212, 175, 55, 0.2)",
          marginBottom: "24px"
        }}>
          <Youtube size={28} color="var(--accent-gold)" />
        </div>

        <h1 style={{
          fontFamily: "var(--font-serif)",
          fontSize: "2rem",
          color: "var(--text-primary)",
          marginBottom: "8px",
          fontWeight: 600,
          letterSpacing: "0.05em"
        }}>
          Access Node
        </h1>

        <p style={{
          fontFamily: "var(--font-sans)",
          fontSize: "0.75rem",
          color: "rgba(255,255,255,0.5)",
          marginBottom: "40px",
          lineHeight: 1.5
        }}>
          Connect your parameters to unlock ML-driven educational transparency.
        </p>

        {/* ─── BUTTONS ─── */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <a
            href="http://localhost:5005/auth/google"
            onClick={() => localStorage.setItem("y_ai_role", "student")}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "12px",
              width: "100%",
              padding: "14px",
              background: "rgba(255, 255, 255, 0.05)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              borderRadius: "8px",
              color: "var(--text-primary)",
              fontFamily: "var(--font-sans)",
              fontSize: "0.8125rem",
              fontWeight: 500,
              letterSpacing: "0.05em",
              textDecoration: "none",
              transition: "all 0.2s ease"
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = "rgba(212, 175, 55, 0.1)";
              e.currentTarget.style.borderColor = "rgba(212, 175, 55, 0.3)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
              e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.1)";
            }}
          >
            <svg viewBox="0 0 24 24" style={{ width: "18px", height: "18px" }}>
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Login as Student
          </a>

          <a
            href="http://localhost:5005/auth/google"
            onClick={() => localStorage.setItem("y_ai_role", "instructor")}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "12px",
              width: "100%",
              padding: "14px",
              background: "rgba(255, 255, 255, 0.05)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              borderRadius: "8px",
              color: "var(--text-primary)",
              fontFamily: "var(--font-sans)",
              fontSize: "0.8125rem",
              fontWeight: 500,
              letterSpacing: "0.05em",
              textDecoration: "none",
              transition: "all 0.2s ease"
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = "rgba(212, 175, 55, 0.1)";
              e.currentTarget.style.borderColor = "rgba(212, 175, 55, 0.3)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
              e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.1)";
            }}
          >
            <svg viewBox="0 0 24 24" style={{ width: "18px", height: "18px" }}>
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Login as Instructor
          </a>
        </div>

        <div style={{
          marginTop: "32px",
          fontFamily: "var(--font-sans)",
          fontSize: "0.6875rem",
          color: "rgba(255,255,255,0.4)",
          lineHeight: 1.6
        }}>
          By continuing, you agree to our <a href="#" style={{ color: "rgba(255,255,255,0.6)", textDecoration: "underline", textUnderlineOffset: "2px" }}>Terms of Service</a> and <a href="#" style={{ color: "rgba(255,255,255,0.6)", textDecoration: "underline", textUnderlineOffset: "2px" }}>Privacy Policy</a>.
        </div>
      </main>
    </div>
  );
}
