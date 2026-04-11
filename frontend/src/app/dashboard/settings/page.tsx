"use client";

import { User, Bell, Shield, Keyboard, Zap, Globe } from "lucide-react";

export default function SettingsPage() {
  const categories = [
    { name: "General", icon: User, active: true },
    { name: "Notifications", icon: Bell },
    { name: "Security", icon: Shield },
    { name: "Keyboard", icon: Keyboard },
    { name: "Neural Sync", icon: Zap },
    { name: "Environment", icon: Globe },
  ];

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-white">Settings</h1>
        <p className="text-sm text-gray-400 font-sans">Manage your Y.AI configuration and personal preferences.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-10">
        {/* Sub-nav */}
        <div className="w-full lg:w-64 space-y-1">
           {categories.map((cat) => (
             <button
               key={cat.name}
               className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-[13px] font-medium transition-colors ${
                 cat.active ? "bg-[#111] text-white" : "text-gray-500 hover:text-white hover:bg-[#111]"
               }`}
             >
               <cat.icon size={16} />
               {cat.name}
             </button>
           ))}
        </div>

        {/* Content */}
        <div className="flex-1 max-w-2xl space-y-8">
           <section className="space-y-4">
              <h3 className="text-sm font-semibold text-white border-b border-[#222] pb-2">Profile Configuration</h3>
              <div className="space-y-6">
                 <div className="space-y-2">
                    <label className="text-[12px] text-gray-400 font-medium uppercase tracking-wider">Display Name</label>
                    <input className="w-full bg-black border border-[#222] rounded-md px-4 py-2 text-sm text-white focus:border-[#444] outline-none transition-colors" defaultValue="Kushagra Saxena" />
                 </div>
                 <div className="space-y-2">
                    <label className="text-[12px] text-gray-400 font-medium uppercase tracking-wider">Neural ID</label>
                    <input className="w-full bg-[#111] border border-[#222] rounded-md px-4 py-2 text-sm text-gray-500 cursor-not-allowed outline-none" disabled value="node_ks_88291_alpha" />
                 </div>
              </div>
           </section>

           <section className="space-y-4">
              <h3 className="text-sm font-semibold text-white border-b border-[#222] pb-2">Appearance</h3>
              <div className="p-4 rounded-xl border border-[#222] bg-[#050505] flex items-center justify-between">
                 <div>
                    <p className="text-[13px] font-medium text-white">High Performance Mode</p>
                    <p className="text-[11px] text-gray-500">Enables optimized Canvas rendering for large graphs.</p>
                 </div>
                 <div className="w-10 h-6 rounded-full bg-white flex items-center px-1">
                    <div className="w-4 h-4 rounded-full bg-black translate-x-4" />
                 </div>
              </div>
           </section>

           <div className="pt-6">
              <button className="px-6 py-2.5 rounded-md bg-white text-black text-[13px] font-bold hover:bg-gray-200 transition-colors">
                Save Changes
              </button>
           </div>
        </div>
      </div>
    </div>
  );
}
