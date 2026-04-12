"use client";
import Link from "next/link";
import { useState, useEffect } from "react";

export default function LandingPage() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [showInstallPopup, setShowInstallPopup] = useState(false);

  useEffect(() => {
    // 1. Register basic service worker to pass PWA criteria
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(console.error);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
      setShowInstallPopup(true);
      console.log('PWA installation prompt is ready');
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) {
      alert("Installation is not ready. You may be using a browser that does not support PWAs, or you already installed the app.");
      return;
    }
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setIsInstallable(false);
      setDeferredPrompt(null);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      backgroundColor: "var(--bg-primary)",
      color: "var(--text-primary)",
      position: "relative",
      overflow: "hidden"
    }}>
      
      {/* --- HEADER --- */}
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
        <nav style={{ display: "flex", gap: "16px", alignItems: "center" }}>
          <Link href="/login" style={{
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
            SIGN IN
          </Link>
        </nav>
      </header>

      {/* --- BACKGROUND MESH --- */}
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

      {/* --- HERO SECTION --- */}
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
          YOUR PERSONAL LEARNING AGENT × KNOWLEDGE GRAPH
        </div>

        {/* --- FEATURES --- */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "32px",
          width: "100%",
          maxWidth: "1000px",
          margin: "0 auto 80px",
          textAlign: "left"
        }}>
          {[
            {
              title: "AI-Powered Recommendations",
              desc: "Get personalized YouTube educational content tailored to your current learning path and mastery level."
            },
            {
              title: "Zettelkasten Knowledge Brain",
              desc: "Visualize your learning journey with an interactive knowledge graph mapping concepts and domains automatically."
            },
            {
              title: "Explainable Insights",
              desc: "Understand why specific topics and videos are recommended. No black boxes, just clear pedagogical logic."
            }
          ].map((feature, idx) => (
            <div key={idx} style={{
              padding: "32px",
              background: "rgba(255, 255, 255, 0.02)",
              border: "1px solid rgba(212, 175, 55, 0.15)",
              borderRadius: "16px",
              backdropFilter: "blur(20px)",
              transition: "transform 0.2s ease, border-color 0.2s ease"
            }}>
              <div style={{
                width: "48px",
                height: "2px",
                backgroundColor: "var(--accent-gold)",
                opacity: 0.5,
                margin: "8px 0 24px"
              }} />
              <h3 style={{ 
                fontFamily: "var(--font-serif)", 
                fontSize: "1.25rem", 
                color: "var(--text-primary)", 
                marginBottom: "12px",
                letterSpacing: "0.05em"
              }}>
                {feature.title}
              </h3>
              <p style={{
                fontFamily: "var(--font-sans)",
                fontSize: "0.875rem",
                color: "rgba(255,255,255,0.6)",
                lineHeight: 1.6
              }}>
                {feature.desc}
              </p>
            </div>
          ))}
        </div>

        {/* --- CALL TO ACTION --- */}
        <div style={{ display: "flex", gap: "24px", alignItems: "center", flexWrap: "wrap", justifyContent: "center" }}>
          <Link href="/login" style={{
            fontFamily: "var(--font-sans)",
            fontSize: "0.875rem",
            letterSpacing: "0.15em",
            backgroundColor: "var(--accent-gold)",
            color: "var(--bg-primary)",
            padding: "16px 48px",
            borderRadius: "8px",
            textDecoration: "none",
            fontWeight: 700,
            transition: "all 0.2s ease",
            boxShadow: "0 0 20px rgba(212, 175, 55, 0.2)"
          }}>
            SIGN IN TO ACCESS
          </Link>
          
          <a href="/yai-extension.zip" download style={{
            fontFamily: "var(--font-sans)",
            fontSize: "0.875rem",
            letterSpacing: "0.15em",
            backgroundColor: "transparent",
            border: "1px solid var(--accent-gold)",
            color: "var(--accent-gold)",
            padding: "15px 47px",
            borderRadius: "8px",
            textDecoration: "none",
            fontWeight: 700,
            transition: "all 0.2s ease",
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.backgroundColor = "rgba(212, 175, 55, 0.1)";
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.backgroundColor = "transparent";
          }}>
            DOWNLOAD YAI EXTENSION!
          </a>
        </div>

      </main>

      {/* --- FOOTER --- */}
      <footer style={{
        position: "relative",
        zIndex: 50,
        padding: "64px 48px",
        borderTop: "1px solid rgba(212, 175, 55, 0.1)",
        backgroundColor: "rgba(0, 0, 0, 0.8)",
        color: "rgba(255,255,255,0.5)"
      }}>
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "48px",
          maxWidth: "1200px",
          margin: "0 auto",
          fontFamily: "var(--font-sans)",
        }}>
          {/* Brand Column */}
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
              <span style={{ color: "var(--text-primary)", fontWeight: 700, fontSize: "1.25rem", letterSpacing: "0.15em" }}>
                y.ai
              </span>
              <span style={{ fontFamily: "var(--font-serif)", letterSpacing: "0.2em", color: "var(--accent-gold)", fontWeight: 400, fontSize: "1rem" }}>
                PLATFORM
              </span>
            </div>
            <p style={{ fontSize: "0.8125rem", lineHeight: 1.6, maxWidth: "250px" }}>
              Your personal learning agent powered by explainable artificial intelligence and probabilistic reasoning.
            </p>
          </div>

          {/* Product Column */}
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "0.8125rem" }}>
            <h4 style={{ color: "var(--text-primary)", fontWeight: 600, letterSpacing: "0.05em", marginBottom: "8px" }}>Product</h4>
            <Link href="/dashboard/knowledge-brain" style={{ color: "inherit", textDecoration: "none", transition: "color 0.2s ease" }}>Knowledge Brain</Link>
            <Link href="/dashboard/recommendations" style={{ color: "inherit", textDecoration: "none", transition: "color 0.2s ease" }}>Recommendations</Link>
            <Link href="#" style={{ color: "inherit", textDecoration: "none", transition: "color 0.2s ease" }}>Analytics Dashboard</Link>
            <Link href="#" style={{ color: "inherit", textDecoration: "none", transition: "color 0.2s ease" }}>Integration Setup</Link>
          </div>

          {/* Company Column */}
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "0.8125rem" }}>
            <h4 style={{ color: "var(--text-primary)", fontWeight: 600, letterSpacing: "0.05em", marginBottom: "8px" }}>Company</h4>
            <Link href="#" style={{ color: "inherit", textDecoration: "none", transition: "color 0.2s ease" }}>About Us</Link>
            <Link href="#" style={{ color: "inherit", textDecoration: "none", transition: "color 0.2s ease" }}>Our Mission</Link>
            <Link href="#" style={{ color: "inherit", textDecoration: "none", transition: "color 0.2s ease" }}>Careers</Link>
            <Link href="#" style={{ color: "inherit", textDecoration: "none", transition: "color 0.2s ease" }}>Contact Support</Link>
          </div>

          {/* Legal Column */}
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "0.8125rem" }}>
            <h4 style={{ color: "var(--text-primary)", fontWeight: 600, letterSpacing: "0.05em", marginBottom: "8px" }}>Legal</h4>
            <Link href="#" style={{ color: "inherit", textDecoration: "none", transition: "color 0.2s ease" }}>Privacy Policy</Link>
            <Link href="#" style={{ color: "inherit", textDecoration: "none", transition: "color 0.2s ease" }}>Terms of Service</Link>
            <Link href="#" style={{ color: "inherit", textDecoration: "none", transition: "color 0.2s ease" }}>Data Security</Link>
            <Link href="#" style={{ color: "inherit", textDecoration: "none", transition: "color 0.2s ease" }}>Cookie Policy</Link>
          </div>
        </div>

        {/* Bottom Banner */}
        <div style={{
          marginTop: "64px",
          paddingTop: "24px",
          borderTop: "1px solid rgba(212, 175, 55, 0.1)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          maxWidth: "1200px",
          margin: "64px auto 0",
          fontFamily: "var(--font-sans)",
          fontSize: "0.75rem"
        }}>
          <div>
            © {new Date().getFullYear()} y.ai Platform. All rights reserved.
          </div>
        </div>
      </footer>

      {/* PWA INSTALL POPUP */}
      {showInstallPopup && (
        <div style={{
          position: "fixed",
          bottom: "24px",
          left: "24px",
          zIndex: 9999,
          backgroundColor: "#000000",
          border: "1px solid rgba(212, 175, 55, 0.2)",
          color: "rgba(255, 255, 255, 0.9)",
          padding: "16px",
          borderRadius: "12px",
          display: "flex",
          alignItems: "center",
          gap: "16px",
          boxShadow: "0 10px 25px -5px rgba(0,0,0,0.5)",
          fontFamily: "var(--font-sans)",
          maxWidth: "calc(100vw - 48px)"
        }}>
          {/* Icon Wrapper */}
          <div style={{
            width: "44px",
            height: "44px",
            backgroundColor: "rgba(212, 175, 55, 0.15)",
            borderRadius: "10px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0
          }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--accent-gold)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
          </div>

          {/* Text Content */}
          <div style={{ flex: 1, minWidth: 0, paddingRight: "8px" }}>
            <div style={{ fontWeight: 600, fontSize: "0.9375rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", color: "var(--accent-gold)" }}>
              Install y.ai
            </div>
            <div style={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.6)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              Add to home screen for offline...
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: "flex", alignItems: "center", gap: "12px", flexShrink: 0 }}>
            <button 
              onClick={() => { handleInstallClick(); setShowInstallPopup(false); }}
              style={{
                backgroundColor: "var(--accent-gold)",
                color: "var(--bg-primary)",
                border: "none",
                borderRadius: "8px",
                padding: "8px 16px",
                fontSize: "0.875rem",
                fontWeight: 700,
                cursor: "pointer",
                transition: "opacity 0.2s"
              }}
              onMouseOver={(e) => e.currentTarget.style.opacity = '0.8'}
              onMouseOut={(e) => e.currentTarget.style.opacity = '1'}
            >
              INSTALL
            </button>
            <button 
              onClick={() => setShowInstallPopup(false)}
              style={{
                background: "none",
                border: "none",
                color: "rgba(255, 255, 255, 0.5)",
                cursor: "pointer",
                padding: "4px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "color 0.2s"
              }}
              onMouseOver={(e) => e.currentTarget.style.color = 'var(--accent-gold)'}
              onMouseOut={(e) => e.currentTarget.style.color = 'rgba(255, 255, 255, 0.5)'}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
