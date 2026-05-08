'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { underwaterMemoryBubbles } from '@/lib/data';
import Modal from './ui/Modal';

interface UnderwaterMemoriesProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function UnderwaterMemories({ isOpen, onClose }: UnderwaterMemoriesProps) {
  const [poppedBubbles, setPoppedBubbles] = useState<Set<number>>(new Set());
  const [revealedText, setRevealedText] = useState('');

  const popBubble = (index: number) => {
    if (poppedBubbles.has(index)) return;
    setPoppedBubbles(prev => new Set(prev).add(index));
    setRevealedText(underwaterMemoryBubbles[index].text);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="text-center mb-4">
        <h2 className="text-xl font-serif text-white/90 text-glow">🌊 Underwater Memories</h2>
        <p className="text-xs text-white/30">deep where memories drift</p>
      </div>

      {/* Ocean scene */}
      <div
        className="relative w-full h-64 sm:h-72 rounded-xl overflow-hidden mb-4"
        style={{
          background: 'linear-gradient(180deg, #0a2040 0%, #081830 25%, #061428 50%, #040e20 75%, #020818 100%)',
        }}
      >
        {/* Light rays from surface */}
        {Array.from({ length: 4 }).map((_, i) => (
          <motion.div
            key={`ray-${i}`}
            className="absolute top-0"
            style={{
              left: `${15 + i * 22}%`,
              width: '2px',
              height: '60%',
              background: 'linear-gradient(180deg, rgba(100,180,255,0.08) 0%, transparent 100%)',
              transform: `rotate(${-5 + i * 3}deg)`,
            }}
            animate={{ opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 4 + i, repeat: Infinity }}
          />
        ))}

        {/* Floating bubbles */}
        {underwaterMemoryBubbles.map((bubble, i) => {
          const popped = poppedBubbles.has(i);
          const depthY = bubble.depth === 'shallow' ? 15 : bubble.depth === 'medium' ? 35 : bubble.depth === 'deep' ? 55 : 75;
          return (
            <AnimatePresence key={i}>
              {!popped && (
                <motion.button
                  className="absolute cursor-pointer"
                  style={{
                    left: `${12 + (i * 23) % 75}%`,
                    top: `${depthY + (i * 7) % 15}%`,
                  }}
                  onClick={() => popBubble(i)}
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.9 }}
                  animate={{
                    y: [-3, 3, -3],
                    x: [-2, 2, -2],
                  }}
                  transition={{
                    duration: 3 + (i % 3),
                    repeat: Infinity,
                    delay: i * 0.4,
                  }}
                  exit={{ scale: 0, opacity: 0 }}
                >
                  <div
                    className="rounded-full border border-white/10"
                    style={{
                      width: `${18 + (i % 3) * 6}px`,
                      height: `${18 + (i % 3) * 6}px`,
                      background: `radial-gradient(circle at 35% 35%, ${bubble.color}40, ${bubble.color}10)`,
                      boxShadow: `0 0 10px ${bubble.color}20`,
                    }}
                  >
                    <div className="absolute top-1 left-1.5 w-1 h-1 rounded-full bg-white/20" />
                  </div>
                </motion.button>
              )}
            </AnimatePresence>
          );
        })}

        {/* Floating particles */}
        {Array.from({ length: 15 }).map((_, i) => (
          <motion.div
            key={`part-${i}`}
            className="absolute w-0.5 h-0.5 rounded-full bg-white/10"
            style={{
              left: `${(i * 19) % 95}%`,
              top: `${(i * 13) % 90}%`,
            }}
            animate={{
              y: [-5, 5, -5],
              opacity: [0.05, 0.15, 0.05],
            }}
            transition={{ duration: 4 + i, repeat: Infinity, delay: i * 0.3 }}
          />
        ))}

        {/* Depth indicators */}
        <div className="absolute right-2 top-0 bottom-0 flex flex-col justify-between py-4">
          {['surface', 'mid', 'deep', 'abyss'].map((label, i) => (
            <p key={label} className="text-[7px] text-white/10 text-right">{label}</p>
          ))}
        </div>
      </div>

      {/* Revealed memory */}
      <AnimatePresence mode="wait">
        {revealedText && (
          <motion.div
            key={revealedText}
            className="glass rounded-xl p-4 text-center"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
          >
            <p className="text-xs text-white/25 mb-2">a memory surfaced...</p>
            <p className="text-sm text-white/60 font-serif italic">&ldquo;{revealedText}&rdquo;</p>
          </motion.div>
        )}
      </AnimatePresence>

      <p className="text-[10px] text-white/20 text-center mt-3">
        {poppedBubbles.size}/{underwaterMemoryBubbles.length} memories found · tap bubbles to surface them
      </p>
    </Modal>
  );
}
