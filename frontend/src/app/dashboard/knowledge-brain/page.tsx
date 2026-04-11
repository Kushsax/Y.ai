"use client";
import { useState, useEffect, useRef } from "react";

interface GraphNode {
  id: string;
  concept?: string;
  label?: string;
  domain?: string;
  group?: string;
  mastery?: number;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
}

interface GraphLink {
  source: string;
  target: string;
  weight?: number;
}

interface GraphData {
  nodes: GraphNode[];
  links: GraphLink[];
}

const DOMAIN_COLORS: Record<string, string> = {
  "Computer Science": "#7c3aed",
  "Mathematics": "#2563eb",
  "Science": "#0d9488",
  "Language": "#d97706",
  "Creative": "#dc2626",
  "General": "#525252",
  "Programming": "#7c3aed",
  "Technology": "#2563eb",
};

export default function KnowledgeBrainPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [graph, setGraph] = useState<GraphData>({ nodes: [], links: [] });
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetch("/youtube_graph.json")
      .then((r) => r.json())
      .then((data) => {
        if (data.nodes && data.nodes.length > 0) {
          setGraph(data);
        } else {
          // Generate demo graph
          setGraph(generateDemoGraph());
        }
      })
      .catch(() => setGraph(generateDemoGraph()));
  }, []);

  useEffect(() => {
    if (!canvasRef.current || graph.nodes.length === 0) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.parentElement?.getBoundingClientRect();
    canvas.width = rect?.width || 800;
    canvas.height = 600;

    // Initialize positions
    const nodes = graph.nodes.map((n, i) => ({
      ...n,
      x: canvas.width / 2 + (Math.random() - 0.5) * 400,
      y: canvas.height / 2 + (Math.random() - 0.5) * 300,
      vx: 0, vy: 0,
    }));

    const nodeMap = new Map(nodes.map((n) => [n.id, n]));

    // Simple force simulation
    function tick() {
      // Repulsion
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[j].x! - nodes[i].x!;
          const dy = nodes[j].y! - nodes[i].y!;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const force = 800 / (dist * dist);
          nodes[i].vx! -= (dx / dist) * force;
          nodes[i].vy! -= (dy / dist) * force;
          nodes[j].vx! += (dx / dist) * force;
          nodes[j].vy! += (dy / dist) * force;
        }
      }

      // Attraction (links)
      for (const link of graph.links) {
        const s = nodeMap.get(typeof link.source === "string" ? link.source : (link.source as any).id);
        const t = nodeMap.get(typeof link.target === "string" ? link.target : (link.target as any).id);
        if (!s || !t) continue;
        const dx = t.x! - s.x!;
        const dy = t.y! - s.y!;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const force = (dist - 100) * 0.005;
        s.vx! += (dx / dist) * force;
        s.vy! += (dy / dist) * force;
        t.vx! -= (dx / dist) * force;
        t.vy! -= (dy / dist) * force;
      }

      // Center gravity + damping
      for (const n of nodes) {
        n.vx! += (canvas.width / 2 - n.x!) * 0.001;
        n.vy! += (canvas.height / 2 - n.y!) * 0.001;
        n.vx! *= 0.9;
        n.vy! *= 0.9;
        n.x! += n.vx!;
        n.y! += n.vy!;
      }
    }

    function draw() {
      ctx!.clearRect(0, 0, canvas.width, canvas.height);

      // Links
      ctx!.strokeStyle = "#e5e5e5";
      ctx!.lineWidth = 1;
      for (const link of graph.links) {
        const s = nodeMap.get(typeof link.source === "string" ? link.source : (link.source as any).id);
        const t = nodeMap.get(typeof link.target === "string" ? link.target : (link.target as any).id);
        if (!s || !t) continue;
        ctx!.beginPath();
        ctx!.moveTo(s.x!, s.y!);
        ctx!.lineTo(t.x!, t.y!);
        ctx!.stroke();
      }

      // Nodes
      for (const n of nodes) {
        const radius = 6 + (n.mastery || 0.5) * 10;
        const domain = n.domain || n.group || "General";
        const color = DOMAIN_COLORS[domain] || "#525252";

        ctx!.beginPath();
        ctx!.arc(n.x!, n.y!, radius, 0, Math.PI * 2);
        ctx!.fillStyle = color;
        ctx!.fill();
        ctx!.strokeStyle = "#fff";
        ctx!.lineWidth = 2;
        ctx!.stroke();

        // Label
        ctx!.fillStyle = "#0a0a0a";
        ctx!.font = "11px Inter, sans-serif";
        ctx!.textAlign = "center";
        ctx!.fillText(n.concept || n.label || n.id, n.x!, n.y! + radius + 14);
      }
    }

    let frame: number;
    function animate() {
      tick();
      draw();
      frame = requestAnimationFrame(animate);
    }
    animate();

    // Click handler
    canvas.onclick = (e) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      for (const n of nodes) {
        const r = 6 + (n.mastery || 0.5) * 10;
        if (Math.sqrt((mx - n.x!) ** 2 + (my - n.y!) ** 2) < r) {
          setSelectedNode(n);
          return;
        }
      }
      setSelectedNode(null);
    };

    return () => cancelAnimationFrame(frame);
  }, [graph]);

  const filteredNodes = searchTerm
    ? graph.nodes.filter((n) => (n.concept || n.label || "").toLowerCase().includes(searchTerm.toLowerCase()))
    : graph.nodes;

  return (
    <div className="animate-in">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "24px" }}>
        <div>
          <h1>Knowledge Brain</h1>
          <p style={{ fontSize: "0.875rem" }}>Your Zettelkasten-style knowledge graph from YouTube learning</p>
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <span style={{ fontSize: "0.8125rem", color: "var(--text-tertiary)" }}>{graph.nodes.length} nodes · {graph.links.length} connections</span>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: "20px" }}>
        <div className="graph-container">
          <canvas ref={canvasRef} style={{ width: "100%", height: "100%" }} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div className="card" style={{ padding: "16px" }}>
            <input
              type="text"
              placeholder="Search concepts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid var(--border-default)", borderRadius: "var(--radius-md)", fontSize: "0.875rem", outline: "none" }}
            />
          </div>

          {selectedNode && (
            <div className="card" style={{ padding: "16px" }}>
              <h3 style={{ marginBottom: "8px" }}>{selectedNode.concept || selectedNode.label}</h3>
              <div style={{ fontSize: "0.8125rem", color: "var(--text-tertiary)", marginBottom: "4px" }}>
                Domain: {selectedNode.domain || selectedNode.group || "General"}
              </div>
              <div style={{ fontSize: "0.8125rem", color: "var(--text-tertiary)" }}>
                Mastery: {((selectedNode.mastery || 0.5) * 100).toFixed(0)}%
              </div>
            </div>
          )}

          <div className="card" style={{ padding: "16px", flex: 1, overflow: "auto", maxHeight: "400px" }}>
            <div style={{ fontWeight: 600, fontSize: "0.875rem", marginBottom: "8px" }}>All Concepts</div>
            {filteredNodes.slice(0, 30).map((n) => (
              <div key={n.id} style={{ padding: "6px 0", borderBottom: "1px solid var(--border-subtle)", fontSize: "0.8125rem", display: "flex", justifyContent: "space-between", cursor: "pointer" }} onClick={() => setSelectedNode(n)}>
                <span>{n.concept || n.label || n.id}</span>
                <span style={{ color: DOMAIN_COLORS[n.domain || n.group || "General"] || "#525252", fontSize: "0.75rem" }}>{n.domain || n.group}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function generateDemoGraph(): GraphData {
  const topics = [
    { concept: "Dynamic Programming", domain: "Computer Science" },
    { concept: "Neural Networks", domain: "Computer Science" },
    { concept: "Linear Algebra", domain: "Mathematics" },
    { concept: "Calculus", domain: "Mathematics" },
    { concept: "Machine Learning", domain: "Computer Science" },
    { concept: "Data Structures", domain: "Computer Science" },
    { concept: "Probability", domain: "Mathematics" },
    { concept: "Graph Theory", domain: "Mathematics" },
    { concept: "Python", domain: "Programming" },
    { concept: "Statistics", domain: "Mathematics" },
    { concept: "Deep Learning", domain: "Computer Science" },
    { concept: "Reinforcement Learning", domain: "Computer Science" },
    { concept: "NLP", domain: "Computer Science" },
    { concept: "Computer Vision", domain: "Computer Science" },
    { concept: "Optimization", domain: "Mathematics" },
  ];

  const nodes = topics.map((t, i) => ({
    id: `node_${i}`,
    ...t,
    mastery: Math.random() * 0.8 + 0.2,
  }));

  const links: GraphLink[] = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (Math.random() < 0.3 || nodes[i].domain === nodes[j].domain) {
        if (Math.random() < 0.5) {
          links.push({ source: nodes[i].id, target: nodes[j].id, weight: Math.random() });
        }
      }
    }
  }

  return { nodes, links };
}
