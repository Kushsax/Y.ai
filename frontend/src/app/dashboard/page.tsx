'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { User, Youtube, Loader2, CheckCircle2 } from 'lucide-react';

export default function DashboardPage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('http://localhost:5005/api/youtube/all', {
      credentials: 'include'
    })
      .then(res => {
        if (!res.ok) {
          throw new Error('Not authenticated');
        }
        return res.json();
      })
      .then(data => {
        setProfile(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError('Failed to load profile. Please log in first.');
        setLoading(false);
      });
  }, []);

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white p-8">
      {/* Background elements */}
      <div className="fixed top-[-20%] left-[-10%] h-[60vh] w-[60vw] rounded-full bg-brand-orange/5 blur-[120px] pointer-events-none"></div>

      <nav className="flex items-center justify-between border-b border-white/10 pb-6 mb-10">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/5 border border-white/10 shadow-[0_0_15px_#ff6b3544]">
            <User size={20} className="text-brand-orange" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-xs text-gray-400">YouTube Data Integration</p>
          </div>
        </div>
        <Link href="/" className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium transition hover:bg-white/10">
          Sign Out
        </Link>
      </nav>

      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-2xl font-bold">YouTube Profile Data</h2>
          {profile && (
            <div className="flex items-center gap-2 rounded-full bg-green-500/10 px-3 py-1 text-sm font-medium text-green-500 border border-green-500/20">
              <CheckCircle2 size={16} /> JSON Parsed & Saved
            </div>
          )}
        </div>

        {loading ? (
          <div className="flex h-64 flex-col items-center justify-center gap-4 rounded-2xl border border-white/5 bg-white/[0.02]">
            <Loader2 size={32} className="animate-spin text-brand-orange" />
            <p className="text-gray-400">Fetching data securely...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-red-500/20 bg-red-500/5 p-10 text-center">
            <h3 className="text-xl font-bold text-red-500">Authentication Required</h3>
            <p className="text-gray-400">{error}</p>
            <Link href="/login" className="mt-4 rounded-full bg-brand-orange px-6 py-2.5 text-sm font-medium text-white shadow-[0_0_15px_#ff6b3566] transition hover:bg-orange-500">
              Go to Login
            </Link>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0d0d0d] shadow-xl">
            <div className="flex items-center gap-2 border-b border-white/5 bg-white/5 px-4 py-3">
              <Youtube size={16} className="text-brand-orange" />
              <span className="font-mono text-sm text-gray-300">youtube_all_data.json</span>
            </div>
            <div className="p-4 max-h-[600px] overflow-auto custom-scrollbar">
              <pre className="font-mono text-sm leading-relaxed text-blue-300">
                {JSON.stringify(profile, null, 2).split('\n').map((line, i) => {
                  // Basic syntax highlighting for JSON keys
                  const match = line.match(/^(\s*)(".*?")(:.*)$/);
                  if (match) {
                    return (
                      <div key={i}>
                        <span>{match[1]}</span>
                        <span className="text-orange-400">{match[2]}</span>
                        <span className="text-gray-300">{match[3]}</span>
                      </div>
                    );
                  }
                  return <div key={i}>{line}</div>;
                })}
              </pre>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
