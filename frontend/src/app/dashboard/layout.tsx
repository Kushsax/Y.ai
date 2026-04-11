"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  BrainCircuit, 
  Activity, 
  Columns, 
  Settings, 
  Bell, 
  Search,
  ChevronRight,
  ExternalLink,
  ChevronDown
} from "lucide-react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const navItems = [
    { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { name: "Knowledge Brain", href: "/dashboard/knowledge-brain", icon: BrainCircuit },
    { name: "Causal Insights", href: "/dashboard/causal", icon: Activity },
    { name: "Compare Models", href: "/dashboard/compare", icon: Columns },
    { name: "Settings", href: "/dashboard/settings", icon: Settings },
  ];

  const currentPathLabel = navItems.find(i => i.href === pathname)?.name || "Dashboard";

  return (
    <div className="flex min-h-screen bg-[#000000] text-[#ededed] font-sans">
      
      {/* ── Sidebar (SaaS Style) ── */}
      <aside className="w-[240px] border-r border-[#222] bg-[#000] flex flex-col fixed inset-y-0 z-50">
        
        {/* Logo Section */}
        <div className="h-14 flex items-center px-4 mb-2">
          <Link href="/" className="flex items-center gap-2.5 hover:opacity-80 transition-opacity">
            <div className="w-6 h-6 rounded-md bg-white flex items-center justify-center text-black font-bold text-sm italic">
              Y
            </div>
            <span className="font-semibold text-sm tracking-tight">Y.AI</span>
            <div className="px-1.5 py-0.5 rounded border border-[#333] bg-[#111] text-[10px] text-gray-500 font-medium">v4.6</div>
          </Link>
        </div>

        {/* Navigation */}
        <div className="flex-1 px-3 space-y-0.5 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-md text-[13px] font-medium transition-colors ${
                  isActive
                    ? "bg-[#111] text-white"
                    : "text-[#888] hover:bg-[#111] hover:text-white"
                }`}
              >
                <item.icon size={16} className={isActive ? "text-white" : "text-[#888]"} />
                {item.name}
              </Link>
            );
          })}
        </div>

        {/* User / Org Section */}
        <div className="p-3 border-t border-[#222]">
          <button className="w-full flex items-center justify-between p-2 rounded-md hover:bg-[#111] transition-colors group">
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 border border-white/10" />
              <div className="flex flex-col items-start translate-y-[-1px]">
                <span className="text-[12px] font-semibold text-white leading-none">Kushagra S.</span>
                <span className="text-[10px] text-gray-500 leading-none mt-1">Personal Plan</span>
              </div>
            </div>
            <ChevronDown size={14} className="text-gray-500 group-hover:text-white transition-colors" />
          </button>
        </div>
      </aside>

      {/* ── Main Content Area ── */}
      <main className="flex-1 ml-[240px] flex flex-col min-h-screen">
        
        {/* Header / Topbar (Typical SaaS) */}
        <header className="h-14 border-b border-[#222] bg-black/50 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-[40]">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 text-[13px] font-medium">
            <span className="text-gray-500">Dashboard</span>
            <ChevronRight size={14} className="text-gray-700" />
            <span className="text-white italic">{currentPathLabel}</span>
          </div>

          {/* Action Area */}
          <div className="flex items-center gap-4">
             {/* Search Shortcut */}
             <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#111] border border-[#222] text-gray-500 hover:border-[#333] transition-colors cursor-text group">
                <Search size={14} />
                <span className="text-[12px]">Search...</span>
                <kbd className="text-[10px] font-sans opacity-50 bg-[#222] px-1.5 rounded border border-[#333] ml-2">⌘K</kbd>
             </div>

             <div className="flex items-center gap-3">
               <button className="p-1.5 rounded-md hover:bg-[#111] text-gray-500 hover:text-white transition-colors">
                 <Bell size={18} />
               </button>
               <div className="w-[1px] h-4 bg-[#222]" />
               <Link href="https://github.com" target="_blank" className="p-1.5 rounded-md hover:bg-[#111] text-gray-500 hover:text-white transition-colors">
                 <ExternalLink size={18} />
               </Link>
             </div>
          </div>
        </header>

        {/* Content Container */}
        <div className="flex-1 p-8 max-w-[1400px] mx-auto w-full">
          {children}
        </div>

      </main>

      <style jsx global>{`
        ::selection {
          background-color: rgba(255, 255, 255, 0.1);
          color: white;
        }
        /* Custom scrollbar for webkit */
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #222; border-radius: 10px; }
        ::-webkit-scrollbar-thumb:hover { background: #333; }
      `}</style>
    </div>
  );
}
