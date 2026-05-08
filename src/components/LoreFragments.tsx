'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { loreFragments } from '@/lib/data';
import { loadState, recordLoreFragment, shouldTrigger, pickRandom } from '@/lib/engine';

export default function LoreFragments() {
  const [activeFragment, setActiveFragment] = useState<typeof loreFragments[0] | null>(null);
  const [symbolVisible, setSymbolVisible] = useState(false);
  const [symbolPos, setSymbolPos] = useState({ x: 50, y: 50 });

  useEffect(() => {
    const interval = setInterval(() => {
      if (activeFragment || symbolVisible) return;

      const state = loadState();
      // Chance scales with visit count: more visits = more lore
      const chance = Math.min(0.06, 0.01 + state.visitCount * 0.003);
      if (!shouldTrigger(chance)) return;

      // Pick an undiscovered fragment, or random if all discovered
      const undiscovered = loreFragments.filter(f => !state.loreFragmentsFound.includes(f.id));
      const fragment = undiscovered.length > 0 ? pickRandom(undiscovered) : pickRandom(loreFragments);

      setSymbolPos({
        x: 10 + Math.random() * 75,
        y: 15 + Math.random() * 65,
      });
      setSymbolVisible(true);
      setActiveFragment(fragment);

      // Auto-hide after 20 seconds
      setTimeout(() => {
        setSymbolVisible(false);
        setTimeout(() => setActiveFragment(null), 1000);
      }, 20000);
    }, 40000);

    return () => clearInterval(interval);
  }, [activeFragment, symbolVisible]);

  const handleSymbolClick = () => {
    if (!activeFragment) return;

    const state = loadState();
    recordLoreFragment(state, activeFragment.id);

    // Symbol stays but becomes "collected"
    setTimeout(() => {
      setSymbolVisible(false);
      setTimeout(() => setActiveFragment(null), 2000);
    }, 4000);
  };

  return (
    <>
      {/* Floating cosmic symbol */}
      <AnimatePresence>
        {symbolVisible && activeFragment && (
          <motion.div
            className="fixed z-[4] cursor-pointer"
            style={{ left: `${symbolPos.x}%`, top: `${symbolPos.y}%` }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{
              opacity: [0, 0.4, 0.4, 0.3],
              scale: [0, 1.2, 1, 1],
            }}
            exit={{ opacity: 0, scale: 0, rotate: 90 }}
            transition={{ duration: 2 }}
            onClick={handleSymbolClick}
          >
            <motion.div
              className="relative"
              animate={{
                rotate: [0, 5],
                y: [0, 4],
              }}
              transition={{ duration: 3, repeat: Infinity, repeatType: 'reverse' as const, ease: 'easeInOut' }}
            >
              {/* Symbol glow */}
              <div
                className="absolute -inset-4 rounded-full"
                style={{
                  background: 'radial-gradient(circle, rgba(184,169,201,0.1) 0%, transparent 70%)',
                }}
              />
              {/* The cosmic symbol */}
              <span className="text-xl text-white/30 select-none">
                {activeFragment.symbol}
              </span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lore text that appears after clicking */}
      <AnimatePresence>
        {activeFragment && !symbolVisible && (
          <motion.div
            className="fixed bottom-28 sm:bottom-32 left-1/2 -translate-x-1/2 z-30 max-w-[85vw] sm:max-w-sm"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 1 }}
          >
            <div className="glass rounded-xl p-3 text-center">
              <p className="text-[10px] text-white/20 uppercase tracking-widest mb-1">
                {activeFragment.symbol} lore fragment discovered
              </p>
              <p className="text-xs text-white/40 font-serif italic">
                &ldquo;{activeFragment.text}&rdquo;
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
