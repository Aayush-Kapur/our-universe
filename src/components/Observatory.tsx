'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { observatoryLogs, constellationData } from '@/lib/data';
import { loadState, getDailySeed, seededRandom, pickRandom } from '@/lib/engine';
import Modal from './ui/Modal';

interface ObservatoryProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Observatory({ isOpen, onClose }: ObservatoryProps) {
  const [activeLog, setActiveLog] = useState('');
  const [constellationView, setConstellationView] = useState(false);
  const [viewedLogs, setViewedLogs] = useState<number[]>([]);

  useEffect(() => {
    if (isOpen) {
      const seed = getDailySeed();
      const rng = seededRandom(seed + 42);
      const logIndex = Math.floor(rng() * observatoryLogs.length);
      setActiveLog(observatoryLogs[logIndex]);
    }
  }, [isOpen]);

  const state = typeof window !== 'undefined' ? loadState() : null;
  const formedConstellations = state?.constellationsFormed || [];
  const starClicks = state?.starClickCount || 0;

  const viewLog = (index: number) => {
    if (!viewedLogs.includes(index)) {
      setViewedLogs(prev => [...prev, index]);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="sm:max-w-2xl">
      <div className="text-center mb-4">
        <h2 className="text-xl font-serif text-white/90 text-glow">🔭 The Observatory</h2>
        <p className="text-xs text-white/30">a quiet place to watch the stars</p>
      </div>

      {/* Telescope viewport */}
      <div className="relative w-full h-48 sm:h-56 rounded-xl overflow-hidden mb-4"
        style={{ background: 'radial-gradient(ellipse at 50% 50%, #0a0a2a 0%, #050510 100%)' }}
      >
        {/* Star field in viewport */}
        {Array.from({ length: 40 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-white"
            style={{
              left: `${(i * 17 + 5) % 95}%`,
              top: `${(i * 23 + 8) % 90}%`,
              width: `${1 + (i % 3)}px`,
              height: `${1 + (i % 3)}px`,
            }}
            animate={{
              opacity: [0.2 + (i % 4) * 0.15, 0.6 + (i % 3) * 0.1, 0.2 + (i % 4) * 0.15],
            }}
            transition={{ duration: 2 + (i % 3), repeat: Infinity, delay: i * 0.1 }}
          />
        ))}

        {/* Constellation lines */}
        {formedConstellations.length > 0 && (
          <svg className="absolute inset-0 w-full h-full">
            {formedConstellations.slice(0, 3).map((cId, ci) => (
              <motion.line
                key={cId}
                x1={`${20 + ci * 25}%`} y1={`${30 + ci * 10}%`}
                x2={`${35 + ci * 20}%`} y2={`${20 + ci * 15}%`}
                stroke="rgba(184,169,201,0.3)"
                strokeWidth="1"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 2, delay: ci * 0.5 }}
              />
            ))}
          </svg>
        )}

        {/* Stats overlay */}
        <div className="absolute bottom-2 left-3 text-[9px] text-white/25 font-mono">
          STARS OBSERVED: {starClicks} · CONSTELLATIONS: {formedConstellations.length}
        </div>
        <div className="absolute top-2 right-3 text-[9px] text-white/25 font-mono">
          LIVE FEED
        </div>
      </div>

      {/* Toggle */}
      <div className="flex justify-center gap-4 mb-4">
        <button
          onClick={() => setConstellationView(false)}
          className={`text-xs transition-colors py-1.5 px-3 rounded-lg ${!constellationView ? 'text-white/70 bg-white/5' : 'text-white/30'}`}
        >
          📋 Logs
        </button>
        <button
          onClick={() => setConstellationView(true)}
          className={`text-xs transition-colors py-1.5 px-3 rounded-lg ${constellationView ? 'text-white/70 bg-white/5' : 'text-white/30'}`}
        >
          ⭐ Constellations
        </button>
      </div>

      <AnimatePresence mode="wait">
        {!constellationView ? (
          <motion.div
            key="logs"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-2 max-h-[30vh] overflow-y-auto pr-1"
          >
            {/* Today's log */}
            <div className="glass rounded-xl p-3">
              <p className="text-[9px] text-white/25 uppercase tracking-widest mb-1">today&apos;s observation</p>
              <p className="text-sm text-white/60 font-serif italic">{activeLog}</p>
            </div>

            {/* Previous logs (seeded per visit count) */}
            {observatoryLogs.slice(0, Math.min(state?.visitCount || 1, 8)).map((log, i) => (
              <motion.button
                key={i}
                onClick={() => viewLog(i)}
                className="w-full text-left glass rounded-xl p-3 hover:bg-white/5 transition-colors"
                whileTap={{ scale: 0.98 }}
              >
                <p className={`text-xs font-mono ${viewedLogs.includes(i) ? 'text-white/40' : 'text-white/25'}`}>
                  {viewedLogs.includes(i) ? log : log.substring(0, 20) + '...'}
                </p>
              </motion.button>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="constellations"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-2 max-h-[30vh] overflow-y-auto pr-1"
          >
            {constellationData.map((c) => {
              const found = formedConstellations.includes(c.id);
              return (
                <div key={c.id} className={`glass rounded-xl p-3 ${found ? 'border border-white/10' : 'opacity-40'}`}>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-white/70">{found ? c.name : '???'}</p>
                    <p className="text-[10px] text-white/25">{c.stars} stars</p>
                  </div>
                  {found && <p className="text-xs text-white/40 font-serif italic mt-1">{c.lore}</p>}
                </div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </Modal>
  );
}
