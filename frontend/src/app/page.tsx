import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";

export default function Home() {
  return (
    <main className="relative flex min-h-screen flex-col items-center overflow-hidden bg-[#0a0a0a]">
      {/* Background Glow Elements */}
      <div className="glow-arch"></div>
      <div className="glow-orange"></div>

      {/* Navigation */}
      <nav className="z-10 flex w-full max-w-6xl items-center justify-between p-6 pt-8">
        <div className="flex items-center gap-2">
          {/* Mock Logo */}
          <div className="h-6 w-6 rounded bg-brand-orange shadow-[0_0_10px_#ff6b35]"></div>
          <span className="text-xl font-bold tracking-wide">LearnOS</span>
        </div>
        <div className="hidden items-center gap-8 text-sm text-gray-300 md:flex">
          <Link href="#features" className="hover:text-white transition">Features</Link>
          <Link href="#use-cases" className="hover:text-white transition">Use Cases</Link>
          <Link href="/dashboard/knowledge-brain" className="hover:text-white transition">Zettelkasten</Link>
        </div>
        <div className="flex gap-4">
          <Link href="/login" className="rounded-full bg-brand-orange px-5 py-2 text-sm font-semibold text-white shadow-[0_0_15px_#ff6b3599] transition hover:bg-orange-500">
            Get started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="z-10 mt-32 flex w-full max-w-4xl flex-col items-center text-center px-4">
        {/* Mascot / Version pill */}
        <div className="mb-8 flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm backdrop-blur-md transition hover:bg-white/10">
          Supercharge learning with our Jellyfish AI <span className="ml-2 flex h-5 w-5 items-center justify-center rounded-full bg-brand-orange text-xs text-white">→</span>
        </div>

        <h1 className="mb-6 text-5xl font-extrabold tracking-tight md:text-7xl">
          Accelerate Your Learning With <span className="bg-gradient-to-r from-brand-orange to-brand-coral bg-clip-text text-transparent">AI</span>
        </h1>
        
        <p className="mb-10 max-w-2xl text-lg text-gray-400">
          AI-driven knowledge graphs & personalized insights. Empower your mind, master more topics, and connect the dots effortlessly.
        </p>

        <div className="flex gap-4">
          <button className="flex items-center gap-2 rounded-full border border-white/20 bg-transparent px-6 py-3 font-medium transition hover:bg-white/5">
            <Play size={18} className="text-white" /> Watch Demo
          </button>
          <Link href="/dashboard" className="rounded-full bg-brand-orange px-8 py-3 font-semibold text-white shadow-[0_0_20px_#ff6b35aa] transition hover:bg-orange-500 hover:shadow-[0_0_30px_#ff6b35cc]">
            Get started for free
          </Link>
        </div>
      </section>

      {/* Embedded Mascot Image Example */}
      <div className="z-10 mt-16 animate-[bounce_4s_ease-in-out_infinite]">
        {/* Replace with your actual Mascot SVG or Next/Image */}
        <div className="relative h-40 w-40 drop-shadow-[0_0_25px_#ff6b35]">
           <svg viewBox="0 0 100 100" className="drop-shadow-[0_0_30px_#ff6b35]">
              <circle cx="50" cy="40" r="30" fill="url(#grad1)" opacity="0.8"/>
              <path d="M 30 55 Q 10 90 20 95 Q 30 100 35 70" stroke="#f9a03f" fill="transparent" strokeWidth="4" strokeLinecap="round"/>
              <path d="M 50 60 Q 30 110 50 110 Q 70 110 50 70" stroke="#ff6b35" fill="transparent" strokeWidth="5" strokeLinecap="round"/>
              <path d="M 70 55 Q 90 90 80 95 Q 70 100 65 70" stroke="#f9a03f" fill="transparent" strokeWidth="4" strokeLinecap="round"/>
              <circle cx="35" cy="45" r="4" fill="white"/>
              <circle cx="65" cy="45" r="4" fill="white"/>
              <path d="M 45 55 Q 50 58 55 55" stroke="white" strokeWidth="2" fill="transparent" strokeLinecap="round"/>
              <defs>
                <radialGradient id="grad1" cx="50%" cy="30%" r="50%">
                  <stop offset="0%" stopColor="#fff"/>
                  <stop offset="50%" stopColor="#ff6b35"/>
                  <stop offset="100%" stopColor="transparent"/>
                </radialGradient>
              </defs>
           </svg>
        </div>
      </div>
      
    </main>
  );
}
