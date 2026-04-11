"use client";

import { Brain, Activity, Zap, TrendingUp, Clock, Target, ArrowUpRight } from "lucide-react";

export default function DashboardOverview() {
  const stats = [
    { label: "Neural Nodes", value: "100", change: "+12%", icon: Brain, color: "text-blue-500" },
    { label: "Sync Velocity", value: "89%", change: "+5%", icon: Zap, color: "text-yellow-500" },
    { label: "Reflow Latency", value: "0.02ms", change: "-0.01ms", icon: Activity, color: "text-emerald-500" },
    { label: "Active Session", value: "12m", change: "Steady", icon: Clock, color: "text-purple-500" },
  ];

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      
      {/* ── Page Header ── */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-white">System Overview</h1>
          <p className="text-sm text-gray-400">Monitoring real-time cognitive synthesis across your neural nodes.</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 rounded-md bg-[#111] border border-[#222] text-[13px] font-medium text-white hover:bg-[#1a1a1a] transition-colors">
            Download Report
          </button>
          <button className="px-4 py-2 rounded-md bg-white text-black text-[13px] font-semibold hover:bg-gray-200 transition-colors">
            Trigger Full Sync
          </button>
        </div>
      </div>

      {/* ── Stats Grid (Typical SaaS Cards) ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="p-5 rounded-xl bg-black border border-[#222] hover:border-[#333] transition-colors space-y-3 group">
            <div className="flex items-center justify-between">
              <div className={`p-2 rounded-md bg-[#111] ${stat.color} border border-[#222]`}>
                <stat.icon size={18} />
              </div>
              <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${stat.change.includes('+') ? 'bg-emerald-500/10 text-emerald-500' : 'bg-gray-500/10 text-gray-500'}`}>
                {stat.change}
              </span>
            </div>
            <div>
              <p className="text-[12px] text-gray-500 font-medium uppercase tracking-wider">{stat.label}</p>
              <h3 className="text-2xl font-bold text-white tracking-tighter mt-1">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* ── Main Data Section ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Knowledge Integrity Chart */}
        <div className="lg:col-span-2 p-6 rounded-xl bg-black border border-[#222] flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-white">Neural Integrity Development</h3>
              <p className="text-[12px] text-gray-500">Connectivity strength across major clusters.</p>
            </div>
            <button className="p-1.5 rounded-md hover:bg-[#111] text-gray-500 transition-colors">
              <ArrowUpRight size={16} />
            </button>
          </div>
          
          <div className="flex-1 flex items-end gap-2 h-[240px] px-2">
            {[40, 75, 45, 95, 65, 85, 50, 90, 100, 60, 80, 100, 70, 90, 55, 80, 45, 70, 95, 60].map((h, i) => (
              <div key={i} className="flex-1 bg-[#1a1a1a] rounded-t-sm hover:bg-white/20 transition-all cursor-help relative group" style={{ height: `${h}%` }}>
                 <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-black border border-[#222] rounded text-[10px] text-white opacity-0 group-hover:opacity-100 transition-opacity z-10">
                   Cluster Stability: {h}%
                 </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between mt-6 pt-4 border-t border-[#111] text-[11px] text-gray-600 font-mono">
             <span>MAR 01</span>
             <span>MAR 15</span>
             <span>MAR 30</span>
          </div>
        </div>

        {/* Status / Feed Card */}
        <div className="p-6 rounded-xl bg-black border border-[#222] flex flex-col space-y-6">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-white">Recent Neural Activity</h3>
            <p className="text-[12px] text-gray-500">Latest node updates and sync events.</p>
          </div>

          <div className="space-y-4 flex-1">
             {[
               { t: "Node Revised", d: "Recursive GNN Logic", s: "2m ago", c: "bg-blue-500" },
               { t: "YouTube Sync", d: "12 liked videos indexed", s: "14m ago", c: "bg-emerald-500" },
               { t: "Integrity Check", d: "98% Graph Stability", s: "1h ago", c: "bg-orange-500" },
               { t: "New Cluster", d: "Formed 'XAI Research'", s: "3h ago", c: "bg-purple-500" }
             ].map((item, i) => (
               <div key={i} className="flex items-start gap-3">
                  <div className={`w-1.5 h-1.5 rounded-full mt-1.5 ${item.c}`} />
                  <div className="space-y-0.5">
                    <p className="text-[12px] font-medium text-white">{item.t} <span className="text-gray-500">· {item.d}</span></p>
                    <p className="text-[11px] text-gray-600">{item.s}</p>
                  </div>
               </div>
             ))}
          </div>

          <button className="w-full py-2.5 rounded-lg bg-[#111] border border-[#222] text-[12px] font-medium text-white hover:bg-[#1a1a1a] transition-colors">
            View All Events
          </button>
        </div>

      </div>

      {/* Settings / Footer Area */}
      <div className="p-8 rounded-xl bg-gradient-to-r from-[#111] to-black border border-[#222] flex items-center justify-between">
         <div className="space-y-1">
            <h4 className="text-sm font-semibold text-white italic">Neural Network Ready</h4>
            <p className="text-[12px] text-gray-500">You are currently running the experimental v4.6 cluster.</p>
         </div>
         <div className="flex gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[11px] font-medium text-emerald-500 uppercase tracking-widest">Connected</span>
         </div>
      </div>

    </div>
  );
}
