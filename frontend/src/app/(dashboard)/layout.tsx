import React from "react";
import Link from "next/link";
import { LayoutDashboard, BrainCircuit, Activity, Columns, Settings, Flame } from "lucide-react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-[#0a0a0a] text-white">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/10 bg-[#0B0A0A]/50 backdrop-blur flex flex-col">
        <div className="p-6 flex items-center gap-3 border-b border-white/10">
          <div className="h-8 w-8 rounded-md bg-gradient-to-br from-brand-orange to-brand-coral shadow-[0_0_15px_#ff6b3599] flex items-center justify-center">
            <Flame size={18} className="text-white" />
          </div>
          <span className="font-bold text-lg tracking-wide">LearnOS</span>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <Link href="/dashboard" className="flex items-center gap-3 px-3 py-2 text-sm text-gray-400 hover:text-white hover:bg-white/5 rounded-md transition">
            <LayoutDashboard size={18} /> Overview
          </Link>
          <Link href="/dashboard/knowledge-brain" className="flex items-center gap-3 px-3 py-2 text-sm text-white bg-brand-orange/10 border border-brand-orange/20 rounded-md transition shadow-[insert_0_0_10px_#ff6b3522]">
            <BrainCircuit size={18} className="text-brand-orange" /> Knowledge Brain
          </Link>
          <Link href="/dashboard/causal" className="flex items-center gap-3 px-3 py-2 text-sm text-gray-400 hover:text-white hover:bg-white/5 rounded-md transition">
            <Activity size={18} /> Causal Insights
          </Link>
          <Link href="/dashboard/compare" className="flex items-center gap-3 px-3 py-2 text-sm text-gray-400 hover:text-white hover:bg-white/5 rounded-md transition">
            <Columns size={18} /> Compare Models
          </Link>
        </nav>

        <div className="p-4 border-t border-white/10">
          <button className="flex items-center gap-3 px-3 py-2 w-full text-sm text-gray-400 hover:text-white hover:bg-white/5 rounded-md transition">
            <Settings size={18} /> Settings
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
