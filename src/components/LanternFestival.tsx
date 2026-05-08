'use client';
import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { lanternWishes } from '@/lib/data';
import { loadState, recordLanternRelease, saveState, pickRandom } from '@/lib/engine';
import Modal from './ui/Modal';

interface LanternFestivalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Lantern {
  id: number;
  x: number;
  wish: string;
  color: string;
}

let lanternId = 0;

export default function LanternFestival({ isOpen, onClose }: LanternFestivalProps) {
  const [lanterns, setLanterns] = useState<Lantern[]>([]);
  const [currentWish, setCurrentWish] = useState('');
  const [releasing, setReleasing] = useState(false);
  const [totalReleased, setTotalReleased] = useState(0);

  useState(() => {
    if (typeof window !== 'undefined') {
      const state = loadState();
      setTotalReleased(state.lanternsReleased);
    }
  });

  const colors = ['#ffaa55', '#ff8844', '#ffcc66', '#ffdd88', '#ff9955'];

  const releaseLantern = useCallback(() => {
    const wish = currentWish.trim() || pickRandom(lanternWishes);
    const newLantern: Lantern = {
      id: lanternId++,
      x: 20 + Math.random() * 60,
      wish,
      color: pickRandom(colors),
    };

    setLanterns(prev => [...prev, newLantern]);
    setCurrentWish('');
    setReleasing(true);
    setTimeout(() => setReleasing(false), 500);

    // Record
    const state = loadState();
    recordLanternRelease(state);
    setTotalReleased(state.lanternsReleased);

    // Clean up old lanterns
    setTimeout(() => {
      setLanterns(prev => prev.filter(l => l.id !== newLantern.id));
    }, 12000);
  }, [currentWish]);

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="text-center mb-4">
        <h2 className="text-xl font-serif text-white/90 text-glow">🏮 Lantern Festival</h2>
        <p className="text-xs text-white/30">release your wishes into the sky</p>
      </div>

      {/* Sky scene with lanterns */}
      <div
        className="relative w-full h-56 sm:h-64 rounded-xl overflow-hidden mb-4"
        style={{
          background: 'linear-gradient(180deg, #0a0520 0%, #15102a 40%, #1a1530 70%, #201a35 100%)',
        }}
      >
        {/* Background stars */}
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={`lstar-${i}`}
            className="absolute rounded-full bg-white"
            style={{
              left: `${(i * 17 + 5) % 95}%`,
              top: `${(i * 13 + 3) % 50}%`,
              width: '1px', height: '1px',
              opacity: 0.2 + (i % 3) * 0.1,
            }}
          />
        ))}

        {/* Floating lanterns */}
        <AnimatePresence>
          {lanterns.map((lantern) => (
            <motion.div
              key={lantern.id}
              className="absolute"
              style={{ left: `${lantern.x}%`, bottom: '10%' }}
              initial={{ y: 0, opacity: 0, scale: 0.5 }}
              animate={{
                y: -500,
                opacity: [0, 0.9, 0.9, 0.6, 0],
                scale: [0.5, 1, 1, 0.8, 0.6],
                x: [0, Math.random() * 40 - 20],
              }}
              transition={{ duration: 12, ease: 'easeOut' }}
              exit={{ opacity: 0 }}
            >
              {/* Lantern body */}
              <div className="relative">
                <div
                  className="w-6 h-8 rounded-lg"
                  style={{
                    background: `radial-gradient(ellipse at 50% 60%, ${lantern.color} 0%, ${lantern.color}80 60%, transparent 100%)`,
                    boxShadow: `0 0 15px ${lantern.color}60, 0 0 30px ${lantern.color}20`,
                  }}
                />
                {/* Inner glow */}
                <div
                  className="absolute inset-1 rounded"
                  style={{ background: `${lantern.color}40` }}
                />
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Pre-existing ambient lanterns */}
        {Array.from({ length: 5 }).map((_, i) => (
          <motion.div
            key={`ambient-${i}`}
            className="absolute"
            style={{
              left: `${10 + i * 20}%`,
              top: `${10 + (i * 13) % 30}%`,
            }}
            animate={{
              y: [-2, 2, -2],
              opacity: [0.15, 0.3, 0.15],
            }}
            transition={{ duration: 4 + i, repeat: Infinity, delay: i * 0.7 }}
          >
            <div
              className="w-3 h-4 rounded"
              style={{
                background: `radial-gradient(ellipse, ${colors[i % colors.length]}40, transparent)`,
                boxShadow: `0 0 8px ${colors[i % colors.length]}20`,
              }}
            />
          </motion.div>
        ))}

        {/* Counter */}
        <div className="absolute bottom-2 right-3 text-[9px] text-white/20 font-mono">
          {totalReleased} wishes released
        </div>
      </div>

      {/* Wish input */}
      <div className="glass rounded-xl p-4 mb-3">
        <p className="text-xs text-white/30 mb-2">write a wish (or leave empty for a surprise)</p>
        <div className="flex gap-2">
          <input
            type="text"
            value={currentWish}
            onChange={(e) => setCurrentWish(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && releaseLantern()}
            placeholder="I wish..."
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white/70 placeholder-white/20 outline-none focus:border-white/20 transition-colors"
            maxLength={100}
          />
          <motion.button
            onClick={releaseLantern}
            className="glass rounded-xl px-4 py-2 text-sm text-white/50 hover:text-white/80 transition-colors"
            whileTap={{ scale: 0.95 }}
            animate={releasing ? { scale: [1, 1.1, 1] } : {}}
          >
            🏮
          </motion.button>
        </div>
      </div>

      <p className="text-[10px] text-white/15 text-center">every wish floats up and becomes part of the sky</p>
    </Modal>
  );
}
