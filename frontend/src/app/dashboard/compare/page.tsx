"use client";

import { Columns, GitCompare, Cpu } from "lucide-react";

export default function CompareModelsPage() {
  return (
    <div className="flex flex-col items-center justify-center h-full p-8 text-center animate-fade-in">
      <div className="p-6 rounded-3xl bg-purple-500/10 border border-purple-500/20 mb-8">
        <GitCompare size={48} className="text-purple-500" />
      </div>
      <h1 className="text-4xl font-black italic mb-4">Model Benchmarking</h1>
      <p className="text-gray-400 max-w-lg mb-10">Compare your Zettelkasten's reasoning capabilities against industry standard LLMs and GNN architectures.</p>
      
      <div className="flex gap-4 w-full max-w-2xl px-4 py-3 rounded-2xl bg-white/[0.03] border border-white/[0.05] mb-8">
         <div className="flex-1 p-4 rounded-xl bg-purple-500/5 border border-purple-500/20 text-left">
            <Cpu size={14} className="text-purple-400 mb-2" />
            <p className="text-xs font-bold text-white uppercase">Y.AI Neural v4.6</p>
         </div>
         <div className="flex items-center justify-center px-4 font-black italic text-gray-700">VS</div>
         <div className="flex-1 p-4 rounded-xl bg-white/5 border border-white/10 text-left">
            <Cpu size={14} className="text-gray-500 mb-2" />
            <p className="text-xs font-bold text-gray-500 uppercase">External LLM-4</p>
         </div>
      </div>

      <button className="px-8 py-3 rounded-xl bg-purple-600 text-white font-bold text-xs uppercase tracking-widest shadow-[0_0_20px_rgba(168,85,247,0.3)] transition hover:bg-purple-500">
        Run Benchmark Sync
      </button>
    </div>
  );
}
