"use client";

import dynamic from 'next/dynamic';
import { Share2, Download, Maximize2, RefreshCw } from "lucide-react";

const KnowledgeGraph = dynamic(() => import('@/components/KnowledgeGraph'), { ssr: false });

export default function KnowledgeBrainPage() {
  return (
    <div className="flex flex-col h-[calc(100vh-10rem)] animate-in fade-in duration-1000">
      
      {/* ── View Header ── */}
      <div className="flex items-center justify-between mb-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-white italic">Neural Knowledge Brain</h1>
          <p className="text-sm text-gray-400 font-sans">Visualizing 100 atomic notes and their relational YouTube context.</p>
        </div>
        <div className="flex gap-2">
          <button className="p-2 rounded-md bg-[#111] border border-[#222] text-gray-500 hover:text-white transition-colors">
            <Share2 size={16} />
          </button>
          <button className="p-2 rounded-md bg-[#111] border border-[#222] text-gray-500 hover:text-white transition-colors">
            <Download size={16} />
          </button>
          <button className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-white text-black text-[13px] font-semibold hover:bg-gray-200 transition-colors">
            <RefreshCw size={14} className="hover:rotate-180 transition-transform duration-500" />
            Sync YouTube
          </button>
        </div>
      </div>

      {/* ── Graph Container ── */}
      <div className="flex-1 relative rounded-2xl border border-[#222] bg-[#050505] overflow-hidden shadow-2xl">
        <KnowledgeGraph />
        
        {/* Floating View Controls (SaaS Style) */}
        <div className="absolute bottom-4 right-4 flex flex-col gap-2 z-40">
           <button className="p-2.5 rounded-lg bg-black/80 backdrop-blur-md border border-[#333] text-gray-400 hover:text-white transition-all shadow-xl">
             <Maximize2 size={16} />
           </button>
        </div>
      </div>

    </div>
  );
}
