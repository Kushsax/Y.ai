"use client";

import { Activity, Shield, AlertTriangle } from "lucide-react";

export default function CausalInsightsPage() {
  return (
    <div className="flex flex-col items-center justify-center h-full p-8 text-center animate-fade-in">
      <div className="p-6 rounded-3xl bg-brand-orange/10 border border-brand-orange/20 mb-8 animate-pulse">
        <Activity size={48} className="text-brand-orange" />
      </div>
      <h1 className="text-4xl font-black italic mb-4">Causal Insights Engine</h1>
      <p className="text-gray-400 max-w-lg mb-10">We are processing your knowledge graph to identify hidden causal relationships and dependency clusters. This requires a deeper neural sync.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl">
        {[
          { label: "Stability", value: "0.98", icon: Shield },
          { label: "Entropy", value: "0.12", icon: Activity },
          { label: "Risk Factor", value: "Low", icon: AlertTriangle },
        ].map((item, i) => (
          <div key={i} className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.05]">
             <item.icon size={20} className="text-gray-500 mb-4 mx-auto" />
             <p className="text-2xl font-black">{item.value}</p>
             <p className="text-[10px] uppercase font-bold text-gray-600 tracking-widest">{item.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
