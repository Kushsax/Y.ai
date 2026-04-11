"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { Youtube, Search, DownloadCloud } from "lucide-react";

// Dynamically import force graph so it only loads on the client
const ForceGraph2D = dynamic(() => import("react-force-graph-2d"), { ssr: false });

const MOCK_GRAPH_DATA = {
  nodes: [
    { id: "React", group: 1, val: 20 },
    { id: "Next.js", group: 1, val: 15 },
    { id: "OAuth 2.0", group: 2, val: 10 },
    { id: "Google Cloud", group: 2, val: 12 },
    { id: "Clustering Algorithms", group: 3, val: 18 },
  ],
  links: [
    { source: "React", target: "Next.js" },
    { source: "OAuth 2.0", target: "Google Cloud" },
    { source: "React", target: "OAuth 2.0" },
  ],
};

export default function KnowledgeBrainPage() {
  const [syncing, setSyncing] = useState(false);

  const handleSync = () => {
    setSyncing(true);
    setTimeout(() => {
      setSyncing(false);
    }, 2000);
  };

  return (
    <div className="flex h-[calc(100vh-64px)] w-full flex-col bg-[#0B0A0A] p-6 text-white relative overflow-hidden">
      <div className="absolute top-0 right-0 h-64 w-64 bg-brand-orange/10 blur-[100px] pointer-events-none" />

      <div className="flex w-full items-center justify-between z-10">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-brand-orange to-brand-coral bg-clip-text text-transparent">
            Zettelkasten Brain
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Visualizing your learned concepts & YouTube clustered topics.
          </p>
        </div>
        
        <div className="flex items-center gap-4 bg-white/5 p-2 rounded-lg border border-white/10 backdrop-blur-md">
          <div className="flex items-center gap-2 px-3 border-r border-white/10">
            <Youtube size={20} className="text-red-500" />
            <span className="text-sm font-medium">YouTube Sync</span>
          </div>
          <button 
            onClick={handleSync}
            className="flex items-center gap-2 bg-brand-orange hover:bg-orange-500 text-white px-4 py-1.5 rounded-md text-sm font-medium transition"
          >
            {syncing ? <DownloadCloud size={16} className="animate-bounce" /> : <Search size={16} />}
            {syncing ? "Fetching History..." : "Sync Now"}
          </button>
        </div>
      </div>

      <div className="mt-8 flex-1 rounded-xl border border-white/10 bg-black/40 shadow-[0_0_50px_rgba(255,107,53,0.05)] overflow-hidden">
        {/* We use highly branded colors for the nodes */}
        <ForceGraph2D
          graphData={MOCK_GRAPH_DATA}
          nodeAutoColorBy="group"
          nodeColor={(node: any) => node.group === 1 ? '#FF6B35' : node.group === 2 ? '#F9A03F' : '#ffffff'}
          backgroundColor="rgba(0,0,0,0)"
          linkColor={() => "rgba(255, 255, 255, 0.1)"}
        />
      </div>
    </div>
  );
}
