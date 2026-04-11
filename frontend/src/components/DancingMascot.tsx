'use client';

import { motion } from 'framer-motion';

interface JellyfishProps {
  wobble?: number;
}

export default function DancingMascot({ wobble = 0 }: JellyfishProps) {
  return (
    <div className="relative pointer-events-none select-none" style={{ width: 120, height: 120 }}>
      <svg viewBox="0 0 100 120" className="w-full h-full drop-shadow-[0_0_20px_rgba(255,107,53,0.7)]">
        <defs>
          <radialGradient id="jellyBodyGrad" cx="50%" cy="35%" r="55%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#ff6b35" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#cc3300" stopOpacity="0.6" />
          </radialGradient>
          <radialGradient id="jellyInnerGrad" cx="40%" cy="40%" r="45%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#ff6b35" stopOpacity="0" />
          </radialGradient>
          <filter id="jellyGlow">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Main bell — morphed with path d animation to avoid SVG attribute issues */}
        <motion.path
          fill="url(#jellyBodyGrad)"
          filter="url(#jellyGlow)"
          animate={{
            d: [
              'M 18 38 Q 18 10 50 10 Q 82 10 82 38 Q 82 66 50 66 Q 18 66 18 38 Z',
              'M 15 38 Q 15 6 50 6 Q 85 6 85 38 Q 85 62 50 68 Q 15 62 15 38 Z',
              'M 18 38 Q 18 10 50 10 Q 82 10 82 38 Q 82 66 50 66 Q 18 66 18 38 Z',
            ],
          }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Inner highlight */}
        <motion.ellipse
          cx={44}
          cy={28}
          rx={12}
          ry={9}
          fill="url(#jellyInnerGrad)"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        />

        {/* Bottom fringe */}
        <motion.path
          stroke="#ff6b35"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
          animate={{
            d: [
              'M 18 62 Q 25 72 32 62 Q 39 72 46 62 Q 53 72 60 62 Q 67 72 74 62 Q 78 70 82 62',
              'M 18 62 Q 25 67 32 62 Q 39 69 46 62 Q 53 68 60 62 Q 67 68 74 62 Q 78 65 82 62',
              'M 18 62 Q 25 72 32 62 Q 39 72 46 62 Q 53 72 60 62 Q 67 72 74 62 Q 78 70 82 62',
            ],
          }}
          transition={{ duration: 1.2, repeat: Infinity }}
        />

        {/* Tentacles */}
        {([20, 30, 40, 50, 60, 70] as number[]).map((x, i) => (
          <motion.path
            key={i}
            stroke={i % 2 === 0 ? '#ff6b35' : '#f9a03f'}
            strokeWidth={i % 3 === 0 ? 2.5 : 1.8}
            fill="none"
            strokeLinecap="round"
            animate={{
              d: [
                `M ${x} 66 C ${x - 8 + i * 2} 84 ${x + 8 - i} 98 ${x - 4 + i * 2} 115`,
                `M ${x} 66 C ${x + 8 - i} 84 ${x - 8 + i * 2} 98 ${x + 4 - i} 115`,
                `M ${x} 66 C ${x - 8 + i * 2} 84 ${x + 8 - i} 98 ${x - 4 + i * 2} 115`,
              ],
            }}
            transition={{ duration: 0.8 + i * 0.15, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}

        {/* Eyes */}
        <circle cx={40} cy={36} r={3.5} fill="white" opacity={0.9} />
        <circle cx={60} cy={36} r={3.5} fill="white" opacity={0.9} />
        <circle cx={41} cy={36} r={1.8} fill="#1a0a00" />
        <circle cx={61} cy={36} r={1.8} fill="#1a0a00" />
        <circle cx={42} cy={35} r={0.8} fill="white" />
        <circle cx={62} cy={35} r={0.8} fill="white" />
      </svg>
    </div>
  );
}
