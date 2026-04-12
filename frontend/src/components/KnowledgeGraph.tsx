'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import * as d3 from 'd3';
import {
  ZETTEL_NOTES, YOUTUBE_REFS, TAG_COLORS,
  type ZettelNote, type YouTubeRef
} from '@/lib/knowledgeData';

const SAMPLE_LEARNING_PATH = ["Z001", "Z005", "Z010", "Z015"];

// ── Types ────────────────────────────────────────────────────────────────────
interface GraphNode extends d3.SimulationNodeDatum {
  id: string;
  type: 'zettel' | 'youtube';
  data: ZettelNote | YouTubeRef;
  color: string;
  radius: number;
}
interface GraphLink extends d3.SimulationLinkDatum<GraphNode> {
  source: string | GraphNode;
  target: string | GraphNode;
  strength: number;
}
interface SelectedNode { node: GraphNode; }

// ── Build graph ──────────────────────────────────────────────────────────────
function buildGraphData(activeTag: string | null, showLP: boolean) {
  const filtered = activeTag
    ? ZETTEL_NOTES.filter(n => n.tags.includes(activeTag) || SAMPLE_LEARNING_PATH.includes(n.id))
    : ZETTEL_NOTES;
  const ids = new Set(filtered.map(n => n.id));

  const nodes: GraphNode[] = [
    ...filtered.map(n => ({
      id: n.id, type: 'zettel' as const, data: n,
      color: TAG_COLORS[n.tags[0]] || '#9CA3AF',
      radius: 5 + n.importance * 14,
    })),
    ...YOUTUBE_REFS.map(y => ({
      id: y.id, type: 'youtube' as const, data: y,
      color: '#22D3EE', radius: 8,
    })),
  ];

  const links: GraphLink[] = [];
  filtered.forEach(n => {
    n.links.forEach(t => { if (ids.has(t)) links.push({ source: n.id, target: t, strength: 0.35 }); });
    n.youtube_ref.forEach(y => links.push({ source: n.id, target: y, strength: 0.15 }));
  });
  if (showLP) {
    for (let i = 0; i < SAMPLE_LEARNING_PATH.length - 1; i++)
      links.push({ source: SAMPLE_LEARNING_PATH[i], target: SAMPLE_LEARNING_PATH[i + 1], strength: 0.9 });
  }
  return { nodes, links };
}

// ── Component ────────────────────────────────────────────────────────────────
export default function KnowledgeGraph() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const simRef = useRef<d3.Simulation<GraphNode, GraphLink> | null>(null);
  const transformRef = useRef(d3.zoomIdentity);
  const nodesRef = useRef<GraphNode[]>([]);
  const linksRef = useRef<GraphLink[]>([]);
  const animRef = useRef<number>(0);
  const mouseRef = useRef({ x: -999, y: -999 });
  const hoveredRef = useRef<GraphNode | null>(null);

  const [selected, setSelected] = useState<SelectedNode | null>(null);
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [showLP, setShowLP] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [dims, setDims] = useState({ w: 800, h: 600 });
  const [hoverLabel, setHoverLabel] = useState<{ text: string; x: number; y: number } | null>(null);

  // Resize
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      setDims({ w: width, h: height });
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Main canvas render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = dims.w * dpr;
    canvas.height = dims.h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const { nodes, links } = buildGraphData(activeTag, showLP);
    nodesRef.current = nodes;
    linksRef.current = links;

    // Force simulation
    const sim = d3.forceSimulation(nodes)
      .force('link', d3.forceLink<GraphNode, GraphLink>(links).id(d => d.id).distance(d => d.strength > 0.5 ? 70 : 110).strength(d => d.strength * 0.4))
      .force('charge', d3.forceManyBody().strength(-220).distanceMax(400))
      .force('center', d3.forceCenter(dims.w / 2, dims.h / 2).strength(0.06))
      .force('collision', d3.forceCollide<GraphNode>().radius(d => d.radius + 6))
      .alphaDecay(0.015);
    simRef.current = sim;

    // Zoom
    const zoomBehavior = d3.zoom<HTMLCanvasElement, unknown>()
      .scaleExtent([0.08, 5])
      .on('zoom', (e) => { transformRef.current = e.transform; });
    d3.select(canvas).call(zoomBehavior);

    // Drag
    let dragNode: GraphNode | null = null;
    d3.select(canvas)
      .on('mousedown', (e) => {
        const [mx, my] = transformRef.current.invert([e.offsetX, e.offsetY]);
        dragNode = nodes.find(n => Math.hypot(n.x! - mx, n.y! - my) < n.radius + 4) || null;
        if (dragNode) { sim.alphaTarget(0.3).restart(); dragNode.fx = dragNode.x; dragNode.fy = dragNode.y; }
      })
      .on('mousemove', (e) => {
        const [mx, my] = transformRef.current.invert([e.offsetX, e.offsetY]);
        mouseRef.current = { x: mx, y: my };
        if (dragNode) { dragNode.fx = mx; dragNode.fy = my; }
        // Hover detection
        const hov = nodes.find(n => Math.hypot(n.x! - mx, n.y! - my) < n.radius + 4) || null;
        hoveredRef.current = hov;
        if (hov) {
          const [sx, sy] = transformRef.current.apply([hov.x!, hov.y!]);
          const title = 'title' in hov.data ? hov.data.title : '';
          setHoverLabel({ text: `${hov.id}: ${title}`, x: sx, y: sy - hov.radius * transformRef.current.k - 14 });
          canvas.style.cursor = 'pointer';
        } else {
          setHoverLabel(null);
          canvas.style.cursor = dragNode ? 'grabbing' : 'grab';
        }
      })
      .on('mouseup', () => {
        if (dragNode) { sim.alphaTarget(0); dragNode.fx = null; dragNode.fy = null; dragNode = null; }
      })
      .on('click', (e) => {
        if (dragNode) return;
        const [mx, my] = transformRef.current.invert([e.offsetX, e.offsetY]);
        const clicked = nodes.find(n => Math.hypot(n.x! - mx, n.y! - my) < n.radius + 4) || null;
        if (clicked) setSelected({ node: clicked });
        else setSelected(null);
      });

    // Animation tick counter for effects
    let tick = 0;

    function draw() {
      tick++;
      const t = transformRef.current;
      ctx.clearRect(0, 0, dims.w, dims.h);
      ctx.save();
      ctx.translate(t.x, t.y);
      ctx.scale(t.k, t.k);

      const hov = hoveredRef.current;
      const hovNeighborIds = new Set<string>();
      if (hov) {
        links.forEach(l => {
          const sId = typeof l.source === 'string' ? l.source : l.source.id;
          const tId = typeof l.target === 'string' ? l.target : l.target.id;
          if (sId === hov.id) hovNeighborIds.add(tId);
          if (tId === hov.id) hovNeighborIds.add(sId);
        });
        hovNeighborIds.add(hov.id);
      }

      // ── Draw links ──
      links.forEach(l => {
        const s = l.source as GraphNode;
        const e = l.target as GraphNode;
          if (s.x === undefined || s.y === undefined || e.x === undefined || e.y === undefined) return;

        const isLP = l.strength > 0.5;
        const isHovLink = hov && (hovNeighborIds.has(s.id) && hovNeighborIds.has(e.id));
        const dimmed = hov && !isHovLink;

        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(e.x, e.y);

        if (isLP) {
          // Animated gradient for learning path
          const grad = ctx.createLinearGradient(s.x, s.y, e.x, e.y);
          const phase = (tick * 0.02) % 1;
          grad.addColorStop(0, '#FF6B35');
          grad.addColorStop(phase, '#F9A03F');
          grad.addColorStop(1, '#FF6B35');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2.5;
          ctx.setLineDash([8, 4]);
          ctx.lineDashOffset = -tick * 0.8;
          ctx.globalAlpha = 1;
        } else if (isHovLink) {
          ctx.strokeStyle = hov!.color;
          ctx.lineWidth = 1.2;
          ctx.setLineDash([]);
          ctx.globalAlpha = 0.7;
        } else {
          ctx.strokeStyle = 'rgba(255,255,255,0.06)';
          ctx.lineWidth = 0.6;
          ctx.setLineDash([]);
          ctx.globalAlpha = dimmed ? 0.03 : 0.12;
        }
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
      });

      // ── Draw nodes ──
      nodes.forEach(n => {
        if (!n.x || !n.y) return;
        const isHov = hov?.id === n.id;
        const isNeighbor = hov && hovNeighborIds.has(n.id);
        const dimmed = hov && !isNeighbor;
        const isSelected = selected?.node.id === n.id;
        const isLPNode = showLP && SAMPLE_LEARNING_PATH.includes(n.id);

        const alpha = dimmed ? 0.08 : 1;
        const r = isHov ? n.radius * 1.35 : n.radius;

        // Outer glow pulse
        if (!dimmed) {
          const pulseR = r + 6 + Math.sin(tick * 0.04 + n.radius) * 3;
          const glow = ctx.createRadialGradient(n.x, n.y, r * 0.5, n.x, n.y, pulseR);
          glow.addColorStop(0, n.color + '30');
          glow.addColorStop(1, n.color + '00');
          ctx.beginPath();
          ctx.arc(n.x, n.y, pulseR, 0, Math.PI * 2);
          ctx.fillStyle = glow;
          ctx.globalAlpha = isHov ? 0.9 : 0.5;
          ctx.fill();
        }

        // Selection ring
        if (isSelected) {
          ctx.beginPath();
          ctx.arc(n.x, n.y, r + 5, 0, Math.PI * 2);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.globalAlpha = 0.8;
          ctx.stroke();
        }

        // Learning path ring
        if (isLPNode && !isSelected) {
          ctx.beginPath();
          ctx.arc(n.x, n.y, r + 4, 0, Math.PI * 2);
          ctx.strokeStyle = '#FF6B35';
          ctx.lineWidth = 1.5;
          ctx.globalAlpha = 0.6 + Math.sin(tick * 0.05) * 0.3;
          ctx.setLineDash([3, 3]);
          ctx.lineDashOffset = -tick * 0.4;
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Main node fill with gradient
        ctx.globalAlpha = alpha;
        const grad = ctx.createRadialGradient(n.x - r * 0.3, n.y - r * 0.3, r * 0.1, n.x, n.y, r);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.4, n.color);
        grad.addColorStop(1, n.color + 'cc');
        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        // YouTube play icon
        if (n.type === 'youtube') {
          ctx.globalAlpha = alpha * 0.9;
          ctx.fillStyle = 'white';
          ctx.font = `${r * 0.8}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('▶', n.x + 1, n.y + 0.5);
        }

        // Understanding level indicator ring (bottom arc)
        if (n.type === 'zettel') {
          const z = n.data as ZettelNote;
          const lvlAngle = z.understanding_level === 'high' ? Math.PI * 2 : z.understanding_level === 'medium' ? Math.PI * 1.2 : Math.PI * 0.4;
          const lvlColor = z.understanding_level === 'high' ? '#22C55E' : z.understanding_level === 'medium' ? '#F59E0B' : '#EF4444';
          ctx.beginPath();
          ctx.arc(n.x, n.y, r + 2, Math.PI * 0.5, Math.PI * 0.5 + lvlAngle);
          ctx.strokeStyle = lvlColor;
          ctx.lineWidth = 2;
          ctx.globalAlpha = alpha * 0.7;
          ctx.stroke();
        }

        ctx.globalAlpha = 1;
      });

      // ── Particle effects on learning path ──
      if (showLP) {
        links.filter(l => l.strength > 0.5).forEach(l => {
          const s = l.source as GraphNode;
          const e = l.target as GraphNode;
          if (!s.x || !e.x) return;
          const progress = ((tick * 0.01) % 1);
          const px = s.x + (e.x - s.x) * progress;
          const py = s.y! + (e.y! - s.y!) * progress;
          ctx.beginPath();
          ctx.arc(px, py, 3, 0, Math.PI * 2);
          ctx.fillStyle = '#FF6B35';
          ctx.globalAlpha = 0.9;
          ctx.fill();
          // Trail
          for (let j = 1; j <= 3; j++) {
            const tp = Math.max(0, progress - j * 0.04);
            const tx = s.x + (e.x - s.x) * tp;
            const ty = s.y! + (e.y! - s.y!) * tp;
            ctx.beginPath();
            ctx.arc(tx, ty, 2 - j * 0.4, 0, Math.PI * 2);
            ctx.globalAlpha = 0.5 - j * 0.15;
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        });
      }

      ctx.restore();
      animRef.current = requestAnimationFrame(draw);
    }

    sim.on('tick', () => {}); // D3 ticks positions; canvas draws them
    animRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animRef.current);
      sim.stop();
    };
  }, [dims, activeTag, showLP, selected]);

  const selectedZ = selected?.node.type === 'zettel' ? selected.node.data as ZettelNote : null;
  const selectedY = selected?.node.type === 'youtube' ? selected.node.data as YouTubeRef : null;
  const searchMatches = searchQuery.trim()
    ? ZETTEL_NOTES.filter(n => n.title.toLowerCase().includes(searchQuery.toLowerCase()) || n.tags.some(t => t.includes(searchQuery.toLowerCase())))
    : [];

  return (
    <div ref={containerRef} className="relative flex-1 w-full h-full overflow-hidden bg-[#060609]">
      {/* Animated grid bg */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{ backgroundImage: 'radial-gradient(circle, rgba(255,107,53,0.4) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

      {/* Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" style={{ cursor: 'grab' }} />

      {/* Hover tooltip */}
      {hoverLabel && (
        <div className="pointer-events-none absolute z-30 px-3 py-1.5 rounded-lg bg-black/80 backdrop-blur-md border border-white/10 text-[11px] text-white font-medium shadow-lg transition-all"
          style={{ left: hoverLabel.x, top: hoverLabel.y, transform: 'translate(-50%, -100%)' }}>
          {hoverLabel.text}
        </div>
      )}

      {/* ── Top toolbar (glassmorphism) ────────────────────────────────────── */}
      <div className="absolute top-3 left-3 right-3 z-20 flex items-center gap-2 flex-wrap">
        {/* Search */}
        <div className="flex items-center gap-2 bg-black/50 backdrop-blur-xl rounded-xl px-3 py-2 border border-white/[0.06] shadow-lg">
          <svg className="w-3.5 h-3.5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search notes…"
            className="bg-transparent text-xs outline-none w-24 placeholder:text-gray-700 text-white" />
          {searchQuery && (
            <div className="absolute top-full left-0 mt-1 w-72 max-h-48 overflow-y-auto rounded-xl bg-black/90 backdrop-blur-xl border border-white/10 shadow-2xl z-50">
              {searchMatches.length === 0 && <p className="p-3 text-[10px] text-gray-600">No results</p>}
              {searchMatches.slice(0, 8).map(n => (
                <button key={n.id} onClick={() => { setSelected({ node: { id: n.id, type: 'zettel', data: n, color: TAG_COLORS[n.tags[0]], radius: 10 } }); setSearchQuery(''); }}
                  className="flex items-center gap-2 w-full px-3 py-2 text-left hover:bg-white/5 transition border-b border-white/5 last:border-0">
                  <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: TAG_COLORS[n.tags[0]] }} />
                  <span className="text-[11px] text-white truncate">{n.id}: {n.title}</span>
                  <span className="text-[9px] text-gray-600 ml-auto flex-shrink-0">{n.tags[0]}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Tag filters */}
        <div className="flex items-center gap-1 bg-black/50 backdrop-blur-xl rounded-xl px-2 py-1.5 border border-white/[0.06] shadow-lg">
          <button onClick={() => setActiveTag(null)}
            className={`text-[10px] px-2.5 py-1 rounded-lg transition-all duration-200 font-medium ${activeTag === null ? 'bg-white/15 text-white shadow-inner' : 'text-gray-600 hover:text-white hover:bg-white/5'}`}>
            All
          </button>
          {['xai', 'gnn', 'toc', 'os', 'ml', 'education', 'learning'].map(tag => (
            <button key={tag} onClick={() => setActiveTag(activeTag === tag ? null : tag)}
              className="text-[10px] px-2.5 py-1 rounded-lg transition-all duration-200 font-semibold"
              style={{
                background: activeTag === tag ? TAG_COLORS[tag] + '25' : 'transparent',
                color: activeTag === tag ? TAG_COLORS[tag] : '#4B5563',
                boxShadow: activeTag === tag ? `0 0 12px ${TAG_COLORS[tag]}30` : 'none',
              }}>
              {tag.toUpperCase()}
            </button>
          ))}
        </div>

        <div className="flex-1" />

        {/* Learning path */}
        <button onClick={() => setShowLP(p => !p)}
          className={`text-[10px] px-3.5 py-2 rounded-xl border font-bold transition-all duration-300 backdrop-blur-xl ${
            showLP
              ? 'bg-gradient-to-r from-[#FF6B35]/20 to-[#F9A03F]/20 border-[#FF6B35]/40 text-[#FF6B35] shadow-[0_0_20px_rgba(255,107,53,0.2)]'
              : 'bg-black/50 border-white/[0.06] text-gray-500 hover:text-white hover:border-white/20'
          }`}>
          {showLP ? '⚡ Path Active' : '◈ Learning Path'}
        </button>

        {/* Legend */}
        <div className="hidden lg:flex items-center gap-2.5 bg-black/50 backdrop-blur-xl rounded-xl px-3 py-1.5 border border-white/[0.06] shadow-lg text-[9px] text-gray-600">
          {[['XAI','#3B82F6'],['GNN','#8B5CF6'],['YT','#22D3EE'],['EDU','#22C55E'],['OS','#14B8A6'],['ML','#6366F1']].map(([l,c]) => (
            <span key={l} className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: c as string, boxShadow: `0 0 6px ${c}60` }} />{l}
            </span>
          ))}
        </div>
      </div>

      {/* ── Stats strip ───────────────────────────────────────────────────── */}
      <div className="absolute bottom-3 left-3 flex gap-3 text-[9px] font-mono text-white/15 z-10">
        <span>{ZETTEL_NOTES.length} nodes</span>
        <span>{YOUTUBE_REFS.length} videos</span>
        <span className="text-red-500/30">{ZETTEL_NOTES.filter(n => n.understanding_level === 'low').length} to review</span>
        <span className="text-green-500/30">{ZETTEL_NOTES.filter(n => n.understanding_level === 'high').length} mastered</span>
        <span>scroll ⊕ zoom · drag ↔ pan · click ● details</span>
      </div>

      {/* ── Detail Panel (glassmorphism) ──────────────────────────────────── */}
      {selected && (
        <div className="absolute right-3 top-16 w-80 rounded-2xl border border-white/[0.08] bg-black/70 backdrop-blur-2xl shadow-[0_8px_40px_rgba(0,0,0,0.6)] z-30 overflow-hidden animate-[slideIn_0.2s_ease-out]"
          onClick={e => e.stopPropagation()}>

          {/* Color accent bar */}
          <div className="h-0.5 w-full" style={{ background: `linear-gradient(90deg, ${selected.node.color}, ${selected.node.color}00)` }} />

          {selectedZ && (
            <div className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[10px] font-mono tracking-wider mb-0.5" style={{ color: selected.node.color }}>{selectedZ.id}</p>
                  <h3 className="font-bold text-[15px] text-white leading-snug">{selectedZ.title}</h3>
                </div>
                <button onClick={() => setSelected(null)} className="text-gray-700 hover:text-white transition text-xl leading-none mt-[-2px]">×</button>
              </div>

              <p className="mt-3 text-[12px] text-gray-400 leading-relaxed">{selectedZ.content}</p>

              {/* Understanding bar */}
              <div className="mt-4 flex items-center gap-2">
                <span className="text-[9px] text-gray-600 uppercase tracking-widest">Level</span>
                <div className="flex-1 flex gap-0.5 h-1.5 rounded-full overflow-hidden bg-white/5">
                  {['low', 'medium', 'high'].map((lvl, i) => (
                    <div key={lvl} className="flex-1 rounded-full transition-all duration-500"
                      style={{
                        background: (['low', 'medium', 'high'].indexOf(selectedZ.understanding_level) >= i)
                          ? (lvl === 'high' ? '#22C55E' : lvl === 'medium' ? '#F59E0B' : '#EF4444')
                          : 'transparent'
                      }} />
                  ))}
                </div>
                <span className="text-[9px] font-bold capitalize" style={{
                  color: selectedZ.understanding_level === 'high' ? '#22C55E' : selectedZ.understanding_level === 'medium' ? '#F59E0B' : '#EF4444'
                }}>{selectedZ.understanding_level}</span>
              </div>

              {/* Importance */}
              <div className="mt-2">
                <div className="h-1 rounded-full bg-white/5 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-[#FF6B35] to-[#F9A03F] transition-all duration-700"
                    style={{ width: `${selectedZ.importance * 100}%` }} />
                </div>
                <p className="text-[9px] text-gray-700 mt-1 font-mono">importance {(selectedZ.importance * 100).toFixed(0)}%</p>
              </div>

              {/* Tags */}
              <div className="mt-3 flex flex-wrap gap-1">
                {selectedZ.tags.map(tag => (
                  <button key={tag} onClick={() => setActiveTag(tag)}
                    className="text-[9px] px-2 py-0.5 rounded-full border transition-all hover:scale-105"
                    style={{ borderColor: TAG_COLORS[tag] + '40', color: TAG_COLORS[tag], background: TAG_COLORS[tag] + '10' }}>
                    {tag}
                  </button>
                ))}
              </div>

              {/* Linked notes */}
              {selectedZ.links.length > 0 && (
                <div className="mt-4">
                  <p className="text-[9px] text-gray-600 uppercase tracking-widest mb-2">Links</p>
                  <div className="flex flex-wrap gap-1">
                    {selectedZ.links.map(id => {
                      const ln = ZETTEL_NOTES.find(n => n.id === id);
                      return ln ? (
                        <button key={id} onClick={() => setSelected({ node: { id, type: 'zettel', data: ln, color: TAG_COLORS[ln.tags[0]], radius: 10 } })}
                          className="text-[10px] px-2 py-1 rounded-lg bg-white/[0.03] border border-white/[0.06] hover:border-white/20 text-gray-500 hover:text-white transition-all">
                          {id}
                        </button>
                      ) : null;
                    })}
                  </div>
                </div>
              )}

              {/* YouTube */}
              {selectedZ.youtube_ref.length > 0 && (
                <div className="mt-4">
                  <p className="text-[9px] text-gray-600 uppercase tracking-widest mb-2">Videos</p>
                  {selectedZ.youtube_ref.map(yId => {
                    const v = YOUTUBE_REFS.find(y => y.id === yId);
                    return v ? (
                      <a key={yId} href={`https://youtube.com/watch?v=${v.videoId}`} target="_blank" rel="noreferrer"
                        className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5 hover:border-cyan-500/30 hover:bg-cyan-500/[0.03] transition-all mt-1.5 group">
                        <img src={v.thumbnail} alt="" className="w-16 h-10 rounded-lg object-cover flex-shrink-0 border border-white/10 group-hover:border-cyan-500/30 transition" />
                        <div className="min-w-0">
                          <p className="text-[11px] text-white group-hover:text-cyan-400 transition truncate">{v.title}</p>
                          <p className="text-[9px] text-gray-600 mt-0.5">{v.channel} · {v.duration}</p>
                        </div>
                      </a>
                    ) : null;
                  })}
                </div>
              )}
            </div>
          )}

          {selectedY && (
            <div className="p-5">
              <div className="flex items-start justify-between">
                <p className="text-[10px] font-mono text-cyan-400 tracking-wider">{selectedY.id} · YouTube</p>
                <button onClick={() => setSelected(null)} className="text-gray-700 hover:text-white transition text-xl leading-none">×</button>
              </div>
              {selectedY.thumbnail && <img src={selectedY.thumbnail} alt="" className="w-full rounded-xl mt-3 border border-white/10" />}
              <h3 className="font-bold text-sm text-white mt-3">{selectedY.title}</h3>
              <p className="text-[10px] text-gray-500 mt-1">{selectedY.channel} · {selectedY.duration}</p>
              <a href={`https://youtube.com/watch?v=${selectedY.videoId}`} target="_blank" rel="noreferrer"
                className="mt-4 flex items-center justify-center gap-2 w-full rounded-xl bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 transition-all text-white text-xs font-bold py-2.5 shadow-[0_4px_20px_rgba(239,68,68,0.3)]">
                ▶ Watch on YouTube
              </a>
            </div>
          )}
        </div>
      )}

      {/* ── Learning Path Ribbon ──────────────────────────────────────────── */}
      {showLP && (
        <div className="absolute bottom-0 left-0 right-0 bg-black/70 backdrop-blur-xl border-t border-[#FF6B35]/20 px-4 py-2.5 flex items-center gap-2 text-[10px] overflow-x-auto z-20">
          <span className="text-[#FF6B35] font-black mr-1 whitespace-nowrap flex items-center gap-1">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#FF6B35] animate-pulse" />
            LEARNING PATH
          </span>
          {SAMPLE_LEARNING_PATH.map((id, i) => {
            const note = ZETTEL_NOTES.find(n => n.id === id);
            return (
              <span key={id} className="flex items-center gap-1.5">
                <button onClick={() => { if (note) setSelected({ node: { id, type: 'zettel', data: note, color: TAG_COLORS[note.tags[0]], radius: 10 } }); }}
                  className="px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.08] text-gray-400 hover:text-[#FF6B35] hover:border-[#FF6B35]/30 hover:bg-[#FF6B35]/[0.05] transition-all whitespace-nowrap">
                  {note?.title.slice(0, 18)}
                </button>
                {i < SAMPLE_LEARNING_PATH.length - 1 && <span className="text-[#FF6B35]/50">→</span>}
              </span>
            );
          })}
        </div>
      )}

      <style jsx>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(12px); }
          to { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </div>
  );
}
