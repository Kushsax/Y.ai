"use client";
import { useState, useEffect, useMemo } from "react";
import { History, Search, Filter, Play, FileText, ExternalLink, Activity, BookOpen, Clock } from "lucide-react";

interface HistoryNode {
  id: string;
  concept?: string;
  label?: string;
  domain?: string;
  group?: string;
  mastery?: number;
  type?: "topic" | "video" | "blog";
  url?: string;
  thumbnail?: string;
  channel?: string;
}

export default function HistoryPage() {
  const [nodes, setNodes] = useState<HistoryNode[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<"all" | "video" | "blog">("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/youtube_graph.json")
      .then((r) => r.json())
      .then((data) => {
        const historyOnly = (data.nodes || []).filter(
          (n: any) => n.type === "video" || n.type === "blog"
        );
        setNodes(historyOnly.reverse());
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filteredNodes = useMemo(() => {
    return nodes.filter((n) => {
      const matchesSearch = (n.concept || n.label || "").toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = filterType === "all" || n.type === filterType;
      return matchesSearch && matchesType;
    });
  }, [nodes, searchTerm, filterType]);

  const stats = useMemo(() => {
    const videos = nodes.filter(n => n.type === "video").length;
    const blogs = nodes.filter(n => n.type === "blog").length;
    const avgMastery = nodes.length > 0 
      ? nodes.reduce((acc, n) => acc + (n.mastery || 0.5), 0) / nodes.length 
      : 0;
    return { videos, blogs, total: nodes.length, avgMastery };
  }, [nodes]);

  if (loading) {
    return (
      <div className="animate-in" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "400px" }}>
        <p style={{ color: "var(--text-tertiary)" }}>Loading your learning trail...</p>
      </div>
    );
  }

  return (
    <div className="animate-in" style={{ maxWidth: "1200px", margin: "0 auto" }}>
      <header style={{ marginBottom: "40px" }}>
        <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "2.5rem", marginBottom: "8px" }}>Learning History</h1>
        <p style={{ color: "var(--text-tertiary)" }}>A comprehensive record of every concept, video, and article you've mastered.</p>
      </header>

      {/* Stats Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "24px", marginBottom: "40px" }}>
        {[
          { label: "Total Nodes Captured", value: stats.total, icon: <Activity size={20} color="var(--accent-gold)" /> },
          { label: "Articles Clipped", value: stats.blogs, icon: <BookOpen size={20} color="#f59e0b" /> },
          { label: "Videos Watched", value: stats.videos, icon: <Play size={20} color="var(--accent-gold)" /> },
          { label: "Average Mastery", value: `${(stats.avgMastery * 100).toFixed(0)}%`, icon: <Clock size={20} color="var(--text-secondary)" /> },
        ].map((s, i) => (
          <div key={i} className="card" style={{ padding: "24px", display: "flex", alignItems: "center", gap: "20px" }}>
            <div style={{ background: "rgba(255,255,255,0.03)", padding: "12px", borderRadius: "12px" }}>{s.icon}</div>
            <div>
              <div style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--text-primary)" }}>{s.value}</div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "0.1em" }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters & Search */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px", flexWrap: "wrap", gap: "20px" }}>
        <div style={{ display: "flex", gap: "12px" }}>
          {["all", "video", "blog"].map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type as any)}
              style={{
                background: filterType === type ? "var(--accent-gold)" : "rgba(255,255,255,0.03)",
                color: filterType === type ? "var(--bg-primary)" : "var(--text-secondary)",
                border: "1px solid rgba(255,255,255,0.1)",
                padding: "8px 20px", borderRadius: "8px", fontSize: "0.875rem", cursor: "pointer",
                fontWeight: 600, textTransform: "capitalize", transition: "all 0.2s ease"
              }}
            >
              {type === "all" ? "All Activity" : type === "video" ? "Videos" : "Articles"}
            </button>
          ))}
        </div>
        <div style={{ position: "relative", minWidth: "300px" }}>
          <Search size={18} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--text-tertiary)" }} />
          <input
            type="text"
            placeholder="Search your history..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: "100%", padding: "12px 12px 12px 40px", background: "rgba(255,255,255,0.03)",
              border: "1px solid var(--border-default)", borderRadius: "12px", color: "var(--text-primary)",
              outline: "none", fontSize: "0.875rem"
            }}
          />
        </div>
      </div>

      {/* History Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: "24px" }}>
        {filteredNodes.length === 0 ? (
          <div style={{ gridColumn: "1/-1", textAlign: "center", padding: "80px", color: "var(--text-tertiary)" }}>
             <History size={48} style={{ opacity: 0.1, marginBottom: "20px" }} />
             <p>No matching learning records found.</p>
          </div>
        ) : (
          filteredNodes.map((item) => (
            <div key={item.id} className="card" style={{ padding: "0", overflow: "hidden", display: "flex", flexDirection: "column" }}>
               {item.thumbnail ? (
                 <div style={{ position: "relative", height: "180px" }}>
                   <img src={item.thumbnail} alt={item.concept} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                   <div style={{ 
                     position: "absolute", top: "12px", right: "12px", 
                     background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)",
                     padding: "4px 8px", borderRadius: "4px", fontSize: "0.625rem", fontWeight: 700, color: "white"
                   }}>
                     {item.type?.toUpperCase()}
                   </div>
                 </div>
               ) : (
                 <div style={{ height: "180px", background: "rgba(255,255,255,0.02)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                   {item.type === "blog" ? <FileText size={48} opacity={0.2} /> : <Play size={48} opacity={0.2} />}
                 </div>
               )}
               <div style={{ padding: "20px", flex: 1, display: "flex", flexDirection: "column" }}>
                 <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "12px" }}>
                   <span style={{ fontSize: "0.625rem", color: "var(--accent-gold)", fontWeight: 700, letterSpacing: "0.05em" }}>
                     {item.domain || "GENERAL"}
                   </span>
                   <span style={{ fontSize: "0.75rem", color: "var(--text-tertiary)", fontWeight: 500 }}>
                     Mastery: {((item.mastery || 0.5) * 100).toFixed(0)}%
                   </span>
                 </div>
                 <h3 style={{ fontSize: "1.125rem", marginBottom: "8px", lineHeight: 1.4 }}>{item.concept || item.label}</h3>
                 <p style={{ fontSize: "0.8125rem", color: "var(--text-tertiary)", marginBottom: "20px" }}>{item.channel}</p>
                 
                 <div style={{ marginTop: "auto" }}>
                   <a 
                     href={item.url} 
                     target="_blank" 
                     rel="noopener noreferrer"
                     style={{
                       display: "flex", alignItems: "center", gap: "8px",
                       fontSize: "0.8125rem", color: "var(--accent-gold)", textDecoration: "none",
                       fontWeight: 600, transition: "opacity 0.2s"
                     }}
                     onMouseOver={(e) => e.currentTarget.style.opacity = "0.7"}
                     onMouseOut={(e) => e.currentTarget.style.opacity = "1"}
                   >
                     {item.type === "blog" ? "Read Article" : "Watch Video"} <ExternalLink size={14} />
                   </a>
                 </div>
               </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
