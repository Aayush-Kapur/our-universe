'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { rooftopThoughts } from '@/lib/data';
import { getDailySeed, seededRandom, pickRandom } from '@/lib/engine';
import Modal from './ui/Modal';

interface RooftopProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Rooftop({ isOpen, onClose }: RooftopProps) {
  const [thought, setThought] = useState('');

  useEffect(() => {
    if (isOpen) {
      const rng = seededRandom(getDailySeed() + 99);
      setThought(rooftopThoughts[Math.floor(rng() * rooftopThoughts.length)]);
    }
  }, [isOpen]);

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="text-center mb-4">
        <h2 className="text-xl font-serif text-white/90 text-glow">🏔️ The Rooftop</h2>
        <p className="text-xs text-white/30">above the city, under the stars</p>
      </div>

      {/* Rooftop scene */}
      <div
        className="relative w-full h-52 sm:h-64 rounded-xl overflow-hidden mb-4"
        style={{
          background: 'linear-gradient(180deg, #0a0a1a 0%, #0d0d2a 30%, #15102a 60%, #1a1530 80%, #252040 100%)',
        }}
      >
        {/* Stars */}
        {Array.from({ length: 30 }).map((_, i) => (
          <motion.div
            key={`rstar-${i}`}
            className="absolute rounded-full bg-white"
            style={{
              left: `${(i * 13 + 7) % 95}%`,
              top: `${(i * 11 + 3) % 40}%`,
              width: `${0.5 + (i % 3) * 0.5}px`,
              height: `${0.5 + (i % 3) * 0.5}px`,
            }}
            animate={{ opacity: [0.2, 0.6, 0.2] }}
            transition={{ duration: 2 + (i % 3), repeat: Infinity, delay: i * 0.15 }}
          />
        ))}

        {/* City skyline */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 400 80" className="w-full h-auto" preserveAspectRatio="xMidYMax meet">
            {/* Buildings silhouette */}
            <rect x="10" y="30" width="20" height="50" fill="#151020" />
            <rect x="35" y="15" width="15" height="65" fill="#12101a" />
            <rect x="55" y="40" width="25" height="40" fill="#151020" />
            <rect x="85" y="20" width="12" height="60" fill="#13101d" />
            <rect x="100" y="35" width="30" height="45" fill="#151020" />
            <rect x="140" y="10" width="18" height="70" fill="#12101a" />
            <rect x="165" y="45" width="22" height="35" fill="#151020" />
            <rect x="195" y="25" width="15" height="55" fill="#13101d" />
            <rect x="215" y="38" width="28" height="42" fill="#151020" />
            <rect x="250" y="15" width="14" height="65" fill="#12101a" />
            <rect x="270" y="30" width="20" height="50" fill="#151020" />
            <rect x="300" y="42" width="25" height="38" fill="#13101d" />
            <rect x="330" y="20" width="16" height="60" fill="#151020" />
            <rect x="350" y="35" width="30" height="45" fill="#12101a" />
            <rect x="385" y="25" width="15" height="55" fill="#151020" />

            {/* Lit windows */}
            {[
              [17, 40], [17, 50], [40, 25], [40, 45], [65, 50], [65, 60],
              [90, 35], [110, 45], [110, 55], [148, 20], [148, 40], [148, 55],
              [175, 55], [200, 35], [225, 48], [225, 58], [258, 25], [278, 40],
              [310, 52], [338, 30], [360, 45], [360, 55],
            ].map(([x, y], i) => (
              <motion.rect
                key={`win-${i}`}
                x={x} y={y} width="3" height="3" rx="0.5"
                fill="#ffd89b"
                animate={{ opacity: [0.2, 0.5, 0.2] }}
                transition={{ duration: 3 + (i % 4), repeat: Infinity, delay: i * 0.3 }}
              />
            ))}
          </svg>
        </div>

        {/* Wind particles */}
        {Array.from({ length: 8 }).map((_, i) => (
          <motion.div
            key={`wind-${i}`}
            className="absolute h-px bg-white/10"
            style={{ width: 10 + (i % 3) * 8, top: `${20 + i * 8}%` }}
            animate={{
              x: [-20, typeof window !== 'undefined' ? window.innerWidth : 400],
              opacity: [0, 0.15, 0],
            }}
            transition={{
              duration: 4 + i,
              delay: i * 0.8,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        ))}

        {/* Railing */}
        <div className="absolute bottom-0 left-0 right-0 h-3 border-t border-white/10" />
      </div>

      {/* Today's thought */}
      <div className="glass rounded-xl p-4 text-center">
        <p className="text-xs text-white/25 uppercase tracking-widest mb-2">tonight&apos;s thought</p>
        <p className="text-sm text-white/60 font-serif italic leading-relaxed">&ldquo;{thought}&rdquo;</p>
      </div>

      {/* Actions */}
      <div className="flex justify-center mt-3">
        <button
          onClick={() => setThought(pickRandom(rooftopThoughts))}
          className="text-xs text-white/30 hover:text-white/60 transition-colors py-1.5 px-3"
        >
          💭 another thought
        </button>
      </div>
    </Modal>
  );
}
