"use client";
import { useState, useEffect, useRef, useMemo } from "react";

interface GraphNode {
  id: string;
  concept?: string;
  label?: string;
  domain?: string;
  group?: string;
  mastery?: number;
  type?: "topic" | "video" | "blog";
  val?: number;
  url?: string;
  thumbnail?: string;
  channel?: string;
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
  "Algorithms": "#7c3aed",
  "Mathematics": "#2563eb",
  "DevOps": "#0d9488",
  "Systems": "#64748b",
  "Science": "#0d9488",
  "Language": "#d97706",
  "Creative": "#dc2626",
  "General": "#525252",
  "Programming": "#7c3aed",
  "Technology": "#2563eb",
  "Artificial Intelligence": "#ec4899",
  "WebDev": "#f59e0b",
  "Security": "#eab308",
  "Web3": "#3b82f6",
};

export default function KnowledgeBrainPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [graph, setGraph] = useState<GraphData>({ nodes: [], links: [] });
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDomain, setSelectedDomain] = useState<string | null>(null);
  const availableDomains = useMemo(
    () => Array.from(new Set(graph.nodes.map((n) => n.domain || n.group || "General"))).sort(),
    [graph.nodes],
  );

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
    const c = ctx;

    const rect = canvas.parentElement?.getBoundingClientRect();
    canvas.width = rect?.width || 800;
    canvas.height = 600;

    // Viewport / Camera Transform
    const transform = { x: 0, y: 0, k: 1 };
    let isDraggingNode: any = null;
    let isPanning = false;

    // Mouse positions in world space
    let cursorX = 0;
    let cursorY = 0;

    // Mouse positions in screen space
    let screenCursorX = 0;
    let screenCursorY = 0;

    canvas.onmousemove = (e) => {
      const rect = canvas.getBoundingClientRect();
      screenCursorX = e.clientX - rect.left;
      screenCursorY = e.clientY - rect.top;
      
      cursorX = (screenCursorX - transform.x) / transform.k;
      cursorY = (screenCursorY - transform.y) / transform.k;

      if (isDraggingNode) {
        isDraggingNode.x = cursorX;
        isDraggingNode.y = cursorY;
        isDraggingNode.vx = 0;
        isDraggingNode.vy = 0;
      } else if (isPanning) {
        transform.x += e.movementX;
        transform.y += e.movementY;
      }
    };

    canvas.onmousedown = (e) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      
      const worldX = (mx - transform.x) / transform.k;
      const worldY = (my - transform.y) / transform.k;

      let clickedNode = null;
      // Search in reverse so top nodes are clicked first
      for (let i = nodes.length - 1; i >= 0; i--) {
        const n = nodes[i];
        const r = 6 + (n.mastery || 0.5) * 10;
        if (Math.sqrt((worldX - n.x!) ** 2 + (worldY - n.y!) ** 2) < r + 10) {
          clickedNode = n;
          break;
        }
      }

      if (clickedNode) {
        isDraggingNode = clickedNode;
        setSelectedNode(clickedNode);
      } else {
        isPanning = true;
        setSelectedNode(null);
      }
    };

    canvas.onmouseup = () => {
      isDraggingNode = null;
      isPanning = false;
    };

    // prevent native drag and select on window
    window.ondragstart = () => false;

    canvas.onmouseleave = () => {
      isDraggingNode = null;
      isPanning = false;
    };

    canvas.onwheel = (e) => {
      e.preventDefault();
      const zoomIntensity = 0.003;
      const wheel = e.deltaY < 0 ? 1 : -1;
      const zoomFactor = Math.exp(wheel * zoomIntensity * Math.abs(e.deltaY));

      const rect = canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      // Limit zoom
      let newK = transform.k * zoomFactor;
      if (newK < 0.1) newK = 0.1;
      if (newK > 5) newK = 5;
      
      const actualZoomFactor = newK / transform.k;

      // Zoom around the pointer
      transform.x = mouseX - (mouseX - transform.x) * actualZoomFactor;
      transform.y = mouseY - (mouseY - transform.y) * actualZoomFactor;
      transform.k = newK;
    };

    // Filter nodes logic applied to physics simulation
    const activeNodes = graph.nodes.filter((n) => {
      if (selectedDomain && (n.domain || n.group || "General") !== selectedDomain) return false;
      if (searchTerm && !(n.concept || n.label || "").toLowerCase().includes(searchTerm.toLowerCase())) return false;
      return true;
    });
    
    // We only simulate physics for activeNodes
    const nodes = activeNodes.map((n, i) => ({
      ...n,
      x: canvas.width / 2 + (Math.random() - 0.5) * 400,
      y: canvas.height / 2 + (Math.random() - 0.5) * 300,
      vx: 0, vy: 0,
    }));

    const nodeMap = new Map(nodes.map((n) => [n.id, n]));

    const activeLinks = graph.links.filter(link => {
       const sid = typeof link.source === "string" ? link.source : (link.source as any).id;
       const tid = typeof link.target === "string" ? link.target : (link.target as any).id;
       return nodeMap.has(sid) && nodeMap.has(tid);
    });

    const domainCenters = new Map();
    availableDomains.forEach((d, i) => {
      const angle = (i / availableDomains.length) * Math.PI * 2;
      const radius = 250;
      domainCenters.set(d, {
        x: canvas.width / 2 + Math.cos(angle) * radius,
        y: canvas.height / 2 + Math.sin(angle) * radius
      });
    });

    // Simple force simulation
    function tick() {
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[j].x! - nodes[i].x!;
          const dy = nodes[j].y! - nodes[i].y!;
          const dist = Math.sqrt(dx * dx + dy * dy) || 0.1;
          
          const domainI = nodes[i].domain || nodes[i].group || "General";
          const domainJ = nodes[j].domain || nodes[j].group || "General";
          
          // Same domains repel less, different domains repel more
          const force = (domainI === domainJ ? 2000 : 8000) / (dist * dist);
          
          if (nodes[i] !== isDraggingNode) {
             nodes[i].vx! -= (dx / dist) * force;
             nodes[i].vy! -= (dy / dist) * force;
          }
          if (nodes[j] !== isDraggingNode) {
             nodes[j].vx! += (dx / dist) * force;
             nodes[j].vy! += (dy / dist) * force;
          }
          
          // Extra push for different clusters
          if (domainI !== domainJ && dist < 120) {
             const extra = (120 - dist) * 0.05;
             if (nodes[i] !== isDraggingNode) { nodes[i].vx! -= (dx / dist) * extra; nodes[i].vy! -= (dy / dist) * extra; }
             if (nodes[j] !== isDraggingNode) { nodes[j].vx! += (dx / dist) * extra; nodes[j].vy! += (dy / dist) * extra; }
          }
        }
      }

      for (const link of activeLinks) {
        const s = nodeMap.get(typeof link.source === "string" ? link.source : (link.source as any).id);
        const t = nodeMap.get(typeof link.target === "string" ? link.target : (link.target as any).id);
        if (!s || !t) continue;
        const dx = t.x! - s.x!;
        const dy = t.y! - s.y!;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const force = (dist - 40) * 0.02; 
        
        if (s !== isDraggingNode) {
           s.vx! += (dx / dist) * force;
           s.vy! += (dy / dist) * force;
        }
        if (t !== isDraggingNode) {
           t.vx! -= (dx / dist) * force;
           t.vy! -= (dy / dist) * force;
        }
      }

      for (const n of nodes) {
        if (n === isDraggingNode) {
           n.vx = 0; n.vy = 0;
           continue; 
        }
        
        // Pull towards domain center
        const domain = n.domain || n.group || "General";
        const center = domainCenters.get(domain);
        if (center) {
           n.vx! += (center.x - n.x!) * 0.003;
           n.vy! += (center.y - n.y!) * 0.003;
        } else {
           n.vx! += (canvas.width / 2 - n.x!) * 0.0005;
           n.vy! += (canvas.height / 2 - n.y!) * 0.0005;
        }
        
        n.vx! *= 0.82;
        n.vy! *= 0.82;
        n.x! += n.vx!;
        n.y! += n.vy!;
      }
    }

    function draw() {
      c.clearRect(0, 0, canvas.width, canvas.height);
      
      c.save();
      c.translate(transform.x, transform.y);
      c.scale(transform.k, transform.k);

      // Find hovered node first
      let hoveredNode = null;
      for (let i = nodes.length - 1; i >= 0; i--) {
        const n = nodes[i];
        const isHovered = Math.sqrt((cursorX - n.x!) ** 2 + (cursorY - n.y!) ** 2) < (4 + (n.mastery || 0.5) * 4) + 5 / transform.k;
        if (isHovered) {
          hoveredNode = n;
          break;
        }
      }

      // Pre-calculate active neighborhood
      const activeNeighborIds = new Set();
      const focusNode = selectedNode || hoveredNode;
      if (focusNode) {
         activeNeighborIds.add(focusNode.id);
         for (const link of activeLinks) {
            const sid = typeof link.source === "string" ? link.source : (link.source as any).id;
            const tid = typeof link.target === "string" ? link.target : (link.target as any).id;
            if (sid === focusNode.id) activeNeighborIds.add(tid);
            if (tid === focusNode.id) activeNeighborIds.add(sid);
         }
      }

      // Links
      for (const link of activeLinks) {
        const s = nodeMap.get(typeof link.source === "string" ? link.source : (link.source as any).id);
        const t = nodeMap.get(typeof link.target === "string" ? link.target : (link.target as any).id);
        if (!s || !t) continue;
        
        // If focusNode exists, highlight links connected directly to focusNode, dim others
        const isFocusLink = focusNode && (s.id === focusNode.id || t.id === focusNode.id);
        const isDimmedLink = focusNode && !isFocusLink;

        c.strokeStyle = isFocusLink ? "rgba(255, 255, 255, 0.8)" : (isDimmedLink ? "rgba(100, 100, 100, 0.1)" : "rgba(100, 100, 100, 0.4)");
        c.lineWidth = (isFocusLink ? 2 : 1) / transform.k; 
        
        c.beginPath();
        c.moveTo(s.x!, s.y!);
        c.lineTo(t.x!, t.y!);
        c.stroke();
      }

      // Nodes
      for (const n of nodes) {
        const isHovered = n === hoveredNode;
        const isActive = n === selectedNode || isHovered;
        const isNeighbor = focusNode && activeNeighborIds.has(n.id);
        const isFaded = focusNode && !isNeighbor;

        const radius = isActive ? 8 : (4 + (n.mastery || 0.5) * 5); 
        const domain = n.domain || n.group || "General";
        let color = isActive ? "#ffffff" : (DOMAIN_COLORS[domain] || "#525252");
        
        c.globalAlpha = isFaded ? 0.2 : 1.0;
        
        c.beginPath();
        c.arc(n.x!, n.y!, radius, 0, Math.PI * 2);
        c.fillStyle = color;
        c.fill();
        
        c.strokeStyle = isActive ? "rgba(255,255,255,1)" : "rgba(255,255,255,0.1)";
        c.lineWidth = isActive ? 2 / transform.k : 1 / transform.k;
        c.stroke();

        if (isActive || isNeighbor || (!focusNode && transform.k > 1.2)) {
          c.fillStyle = isActive ? "rgba(255, 255, 255, 1)" : "rgba(180, 180, 180, 0.8)";
          let scaledFont = Math.max(9, 12 / transform.k);
          c.font = (isActive ? "bold " : "") + scaledFont + "px Inter, sans-serif";
          
          c.textAlign = "center";
          let contentStr = n.concept || n.label || n.id;
          if (contentStr.length > 25 && !isActive) {
            contentStr = contentStr.substring(0, 22) + "...";
          }
          c.fillText(contentStr, n.x!, n.y! + radius + (14 / transform.k));
        }
        
        c.globalAlpha = 1.0; // Reset
      }
      
      c.restore();
    }

    let frame: any;
    function animate() {
      tick();
      draw();
      frame = requestAnimationFrame(animate);
    }
    animate();

    return () => cancelAnimationFrame(frame);
  }, [graph, searchTerm, selectedDomain]);

  const filteredNodes = searchTerm || selectedDomain
    ? graph.nodes.filter((n) => {
        if (selectedDomain && (n.domain || n.group || "General") !== selectedDomain) return false;
        if (searchTerm && !(n.concept || n.label || "").toLowerCase().includes(searchTerm.toLowerCase())) return false;
        return true;
      })
    : graph.nodes;

  return (
    <div className="animate-in">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "24px" }}>
        <div>
          <h1>Knowledge Brain</h1>
          <p style={{ fontSize: "0.875rem" }}>Your Zettelkasten-style knowledge graph from YouTube learning</p>
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <span style={{ fontSize: "0.8125rem", color: "var(--text-tertiary)" }}>{filteredNodes.length} nodes · {graph.links.filter(l => filteredNodes.some(n => n.id === l.source || n.id === (l.source as any).id) && filteredNodes.some(n => n.id === l.target || n.id === (l.target as any).id)).length} connections</span>
        </div>
      </div>

      <div className="kb-split">
        <div className="graph-container" style={{ position: "relative" }}>
          {/* Domain Filter Overlay */}
          <div style={{ position: "absolute", top: "16px", left: "16px", display: "flex", gap: "8px", flexWrap: "wrap", maxWidth: "80%" }}>
             <button
                onClick={() => setSelectedDomain(null)}
                style={{
                  background: selectedDomain === null ? "var(--accent-gold)" : "rgba(255, 255, 255, 0.05)",
                  color: selectedDomain === null ? "#0a0a0a" : "var(--text-secondary)",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  padding: "4px 12px",
                  borderRadius: "16px",
                  fontSize: "0.75rem",
                  cursor: "pointer",
                  transition: "all 0.2s"
                }}
              >
                All
              </button>
             {availableDomains.map(d => (
                <button
                  key={d}
                  onClick={() => setSelectedDomain(d)}
                  style={{
                    background: selectedDomain === d ? (DOMAIN_COLORS[d] || "var(--accent-gold)") : "rgba(255, 255, 255, 0.05)",
                    color: selectedDomain === d ? "#ffffff" : "var(--text-secondary)",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                    padding: "4px 12px",
                    borderRadius: "16px",
                    fontSize: "0.75rem",
                    cursor: "pointer",
                    transition: "all 0.2s"
                  }}
                >
                  {d}
                </button>
             ))}
          </div>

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
              {selectedNode.thumbnail && (
                <img
                  src={selectedNode.thumbnail}
                  alt={selectedNode.concept || selectedNode.label || "Selected concept"}
                  style={{ width: "100%", height: "140px", objectFit: "cover", borderRadius: "8px", marginBottom: "10px" }}
                />
              )}
              <h3 style={{ marginBottom: "8px" }}>{selectedNode.concept || selectedNode.label}</h3>
              <div style={{ fontSize: "0.8125rem", color: "var(--text-tertiary)", marginBottom: "4px" }}>
                Domain: {selectedNode.domain || selectedNode.group || "General"}
              </div>
              {selectedNode.channel && (
                <div style={{ fontSize: "0.8125rem", color: "var(--text-tertiary)", marginBottom: "4px" }}>
                  Channel: {selectedNode.channel}
                </div>
              )}
              <div style={{ fontSize: "0.8125rem", color: "var(--text-tertiary)" }}>
                Mastery: {((selectedNode.mastery || 0.5) * 100).toFixed(0)}%
              </div>
              {selectedNode.url && (
                <a
                  href={selectedNode.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-block",
                    marginTop: "10px",
                    fontSize: "0.8125rem",
                    color: "var(--accent-gold)",
                    textDecoration: "underline",
                  }}
                >
                  {selectedNode.type === "blog" ? "Open Web Article ↗" : "Open YouTube Video ↗"}
                </a>
              )}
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
