'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { Play, ArrowRight, Github, Twitter, Linkedin, Mail, Globe, Zap, Shield, Database } from 'lucide-react';
import DancingMascot from '@/components/DancingMascot';
import PretextText from '@/components/PretextText';

const PS_TEXT = `I am a builder at heart — someone who believes that the most powerful ideas sit at the intersection of machine learning, human cognition, and elegant software. My journey began with a curiosity about why we forget things and how intelligent systems might help us remember better. That curiosity became LearnOS: an AI-powered learning companion that constructs personal knowledge graphs, surfaces forgotten concepts through spaced repetition, and adapts to how each individual thinks. Building LearnOS taught me that great AI is not just about models — it is about designing systems that feel intuitive, trustworthy, and alive. I spent months studying transformer architectures, graph neural networks, and retrieval-augmented generation before writing a single line of product code. I wrote papers, ran user studies, and iterated relentlessly. Along the way I contributed to open-source tooling, collaborated with researchers across three continents, and learned that the hardest problem in AI is not the algorithm — it is asking the right question. I want to pursue graduate study not to collect a credential but to go deeper on the problems that already consume my nights: how do humans form durable mental models, and how can we build AI systems that augment — rather than replace — that process? My long-term goal is to lead a research group focused on human-AI collaboration, specifically in adaptive personalised learning. I believe the next decade will redefine what it means to be an educated person, and I want to be one of the architects of that redefinition.`;

const JELLY_SIZE = 120;

export default function Home() {
  const [jellyPos, setJellyPos] = useState({ x: -300, y: -300 });
  const [wobble, setWobble] = useState(0);
  const lastPos = useRef({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(800);
  const [relPos, setRelPos] = useState({ x: -300, y: -300 });

  const handleMouseMove = useCallback((e: MouseEvent) => {
    const dx = e.clientX - lastPos.current.x;
    const dy = e.clientY - lastPos.current.y;
    const speed = Math.min(Math.sqrt(dx * dx + dy * dy) / 20, 1);
    setWobble(speed);
    lastPos.current = { x: e.clientX, y: e.clientY };
    setJellyPos({ x: e.clientX, y: e.clientY });

    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setRelPos({
        x: e.clientX - rect.left - JELLY_SIZE / 2,
        y: e.clientY - rect.top - JELLY_SIZE / 2,
      });
    }
  }, []);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [handleMouseMove]);

  useEffect(() => {
    const update = () => {
      if (containerRef.current) setContainerWidth(containerRef.current.offsetWidth);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setWobble(w => Math.max(0, w - 0.05)), 50);
    return () => clearTimeout(t);
  }, [wobble]);

  return (
    <main className="relative flex min-h-screen flex-col items-center overflow-x-hidden bg-[#000000] text-white selection:bg-white/10 font-sans">
      
      {/* ── Background Detail ── */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-0 inset-x-0 h-[600px] bg-gradient-to-b from-white/[0.03] to-transparent" />
        <div className="absolute top-[200px] left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-indigo-500/5 blur-[120px] rounded-full" />
      </div>

      {/* ── Global Cursor Jellyfish ── */}
      <div
        style={{
          position: 'fixed',
          left: jellyPos.x - JELLY_SIZE / 2,
          top: jellyPos.y - JELLY_SIZE / 2,
          width: JELLY_SIZE,
          height: JELLY_SIZE,
          zIndex: 10000,
          pointerEvents: 'none',
          willChange: 'transform',
        }}
      >
        <DancingMascot wobble={wobble} />
      </div>

      {/* ── Navigation (Typical SaaS) ── */}
      <nav className="z-50 flex w-full max-w-[1200px] items-center justify-between p-6 px-8 mt-4 rounded-full border border-white/5 bg-black/50 backdrop-blur-md sticky top-6 mx-auto">
        <div className="flex items-center gap-2 group cursor-pointer">
          <div className="h-5 w-5 rounded bg-white flex items-center justify-center font-bold text-black text-[10px] italic">
             Y
          </div>
          <span className="font-semibold text-sm tracking-tight">Y.AI</span>
        </div>
        
        <div className="hidden items-center gap-8 text-[13px] font-medium text-gray-400 md:flex">
          <Link href="#features" className="hover:text-white transition-colors">Features</Link>
          <Link href="#research" className="hover:text-white transition-colors">Research</Link>
          <Link href="/dashboard/knowledge-brain" className="hover:text-white transition-colors">Zettelkasten</Link>
          <Link href="#" className="hover:text-white transition-colors">Blog</Link>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="rounded-full bg-white px-5 py-2 text-[13px] font-semibold text-black hover:bg-gray-200 transition-all active:scale-95"
          >
            Launch App
          </Link>
        </div>
      </nav>

      {/* ── Hero Section (Typical SaaS) ── */}
      <section className="z-10 mt-32 flex w-full max-w-[1200px] flex-col items-center text-center px-6">
        <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1 text-[12px] font-medium text-gray-400 backdrop-blur-3xl animate-in fade-in duration-1000">
          <span className="text-white">v4.6.0</span>
          <span className="w-1 h-1 rounded-full bg-gray-700" />
          Neural Engine Stable Update
          <ChevronRight size={12} />
        </div>

        <h1 className="mb-6 text-5xl font-bold tracking-tight md:text-[80px] leading-[1.1] max-w-4xl text-white">
          Accelerate Your Learning With{' '}
          <span className="italic font-normal">Y.AI</span>
        </h1>

        <p className="mb-10 max-w-2xl text-lg text-gray-400 leading-relaxed font-normal">
          AI-driven knowledge graphs & personalized insights. Empower your mind, master more topics, and connect the dots effortlessly.
        </p>

        <div className="flex flex-wrap justify-center gap-4">
          <Link
            href="/dashboard"
            className="rounded-full bg-white px-8 py-3 text-[14px] font-bold text-black hover:bg-gray-200 transition-all active:scale-95 shadow-xl shadow-white/5"
          >
            Get started for free
          </Link>
          <button className="flex items-center gap-2 rounded-full border border-white/10 bg-transparent px-8 py-3 text-[14px] font-semibold text-white hover:bg-white/5 transition-all">
            <Play size={16} /> Watch Demo
          </button>
        </div>

      </section>

      {/* ── Features Grid (Typical SaaS) ── */}
      <section id="features" className="z-10 mt-40 w-full max-w-[1200px] px-6">
        <div className="flex flex-col items-center mb-16 space-y-3">
          <span className="text-[12px] font-semibold uppercase tracking-widest text-[#888]">Experience</span>
          <h2 className="text-3xl font-bold text-white">Powerful Features for Deep Learning</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           {[
             { t: 'Neural Graph Layout', d: 'Visual relationships mapped in real-time using advanced GNN architectures.', i: Database },
             { t: 'Autonomous Sync', d: 'Connect your YouTube history and notes into a unified knowledge pool.', i: Zap },
             { t: 'Causal Insights', d: 'Identify dependency chains and critical learning paths automatically.', i: Shield },
           ].map((f, i) => (
             <div key={i} className="p-8 rounded-2xl border border-white/10 bg-black hover:bg-white/[0.02] transition-colors space-y-4">
                <div className="p-3 w-fit rounded-lg bg-white/5 border border-white/10">
                   <f.i size={20} className="text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white">{f.t}</h3>
                <p className="text-sm text-gray-400 leading-relaxed font-normal">{f.d}</p>
             </div>
           ))}
        </div>
      </section>

      {/* ── Pretext Interactive Section ── */}
      <section id="research" className="z-10 mt-40 w-full max-w-[1000px] px-6">
        <div className="flex flex-col items-center mb-12 space-y-3">
          <span className="text-[12px] font-semibold uppercase tracking-widest text-[#888]">Technical Showcase</span>
          <h2 className="text-3xl font-bold text-white italic">Deterministic Text Reflow</h2>
        </div>

        <div
          ref={containerRef}
          className="relative rounded-3xl border border-white/10 bg-black p-12 md:p-20 overflow-hidden shadow-2xl group"
          style={{ cursor: 'none' }}
        >
          <div className="relative z-10 transition-transform duration-700">
            <PretextText
              text={PS_TEXT}
              containerWidth={containerWidth - (typeof window !== 'undefined' && window.innerWidth < 768 ? 64 : 128)}
              jellyX={relPos.x}
              jellyY={relPos.y}
              jellySize={JELLY_SIZE}
            />
          </div>

          {/* Technical Metadata */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-6 px-6 py-2 rounded-xl border border-white/10 bg-black/80 text-[10px] font-medium text-gray-500 uppercase tracking-widest whitespace-nowrap">
            <span>PRETEXT.JS ENGINE</span>
            <div className="w-1 h-1 rounded-full bg-gray-700" />
            <span>0.02ms REFLOW</span>
          </div>
        </div>
      </section>

      {/* ── Standard SaaS Footer ── */}
      <footer className="z-10 mt-64 w-full border-t border-white/10 bg-black py-20 px-6">
        <div className="max-w-[1200px] mx-auto grid grid-cols-2 md:grid-cols-5 gap-12 md:gap-8">
           
           <div className="col-span-2 space-y-6">
              <div className="flex items-center gap-2.5">
                <div className="w-6 h-6 rounded bg-white flex items-center justify-center font-bold text-black text-[10px] italic">Y</div>
                <span className="font-semibold text-lg tracking-tight">Y.AI</span>
              </div>
              <p className="text-gray-500 text-sm leading-relaxed max-w-xs font-normal">
                Empowering humans to master knowledge through collaborative autonomous intelligence and graph synthesis.
              </p>
              <div className="flex gap-4">
                 <Link href="#" className="p-2 rounded-md hover:bg-white/5 text-gray-500 hover:text-white transition-colors"><Twitter size={18} /></Link>
                 <Link href="#" className="p-2 rounded-md hover:bg-white/5 text-gray-500 hover:text-white transition-colors"><Github size={18} /></Link>
                 <Link href="#" className="p-2 rounded-md hover:bg-white/5 text-gray-500 hover:text-white transition-colors"><Linkedin size={18} /></Link>
              </div>
           </div>

           <div className="space-y-4">
              <h4 className="text-[13px] font-semibold text-white">Product</h4>
              <ul className="space-y-2 text-[13px] text-gray-500 font-normal">
                <li><Link href="#features" className="hover:text-white transition-colors">Features</Link></li>
                <li><Link href="#research" className="hover:text-white transition-colors">Research</Link></li>
                <li><Link href="/dashboard" className="hover:text-white transition-colors">Dashboard</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Changelog</Link></li>
              </ul>
           </div>

           <div className="space-y-4">
              <h4 className="text-[13px] font-semibold text-white">Company</h4>
              <ul className="space-y-2 text-[13px] text-gray-500 font-normal">
                <li><Link href="#" className="hover:text-white transition-colors">About</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Blog</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Careers</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Media Kit</Link></li>
              </ul>
           </div>

           <div className="space-y-4">
              <h4 className="text-[13px] font-semibold text-white">Legal</h4>
              <ul className="space-y-2 text-[13px] text-gray-400 font-normal">
                <li><Link href="#" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Terms of Service</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Cookie Policy</Link></li>
              </ul>
           </div>

        </div>
        
        <div className="max-w-[1200px] mx-auto mt-20 pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
           <p className="text-[12px] text-gray-600 font-normal">© 2026 Y.AI Autonomous Brain. All rights reserved.</p>
           <div className="flex items-center gap-6 text-[12px] text-gray-700">
              <span className="flex items-center gap-2"><Globe size={14} /> Global / English</span>
              <span className="flex items-center gap-2"><Mail size={14} /> hello@y.ai</span>
           </div>
        </div>
      </footer>

      <style jsx>{`
        .bg-grid-white { background-image: radial-gradient(white 1px, transparent 1px); background-size: 24px 24px; }
      `}</style>
    </main>
  );
}

function ChevronRight({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m9 18 6-6-6-6"/>
    </svg>
  );
}
