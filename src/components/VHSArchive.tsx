'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { vhsMemories } from '@/lib/data';
import Modal from './ui/Modal';

interface VHSArchiveProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function VHSArchive({ isOpen, onClose }: VHSArchiveProps) {
  const [currentTape, setCurrentTape] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [scanLine, setScanLine] = useState(0);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setScanLine(prev => (prev + 2) % 100);
    }, 50);
    return () => clearInterval(interval);
  }, [isPlaying]);

  const tape = vhsMemories[currentTape];

  const nextTape = () => {
    setIsPlaying(false);
    setCurrentTape((currentTape + 1) % vhsMemories.length);
    setTimeout(() => setIsPlaying(true), 500);
  };

  const prevTape = () => {
    setIsPlaying(false);
    setCurrentTape((currentTape - 1 + vhsMemories.length) % vhsMemories.length);
    setTimeout(() => setIsPlaying(true), 500);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="text-center mb-4">
        <h2 className="text-xl font-serif text-white/90 text-glow">📼 VHS Archive</h2>
        <p className="text-xs text-white/30">rewinding moments</p>
      </div>

      {/* CRT Monitor */}
      <div
        className="relative w-full h-48 sm:h-56 rounded-lg overflow-hidden mb-4"
        style={{
          background: '#0a0808',
          border: '3px solid #2a2020',
          boxShadow: 'inset 0 0 30px rgba(0,0,0,0.8)',
        }}
      >
        {/* CRT curvature overlay */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse at 50% 50%, transparent 60%, rgba(0,0,0,0.4) 100%)',
          }}
        />

        {/* Scan lines */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.15) 2px, rgba(0,0,0,0.15) 4px)',
          }}
        />

        {/* Moving scan line */}
        {isPlaying && (
          <motion.div
            className="absolute left-0 right-0 h-0.5 bg-white/5 pointer-events-none"
            style={{ top: `${scanLine}%` }}
          />
        )}

        {/* Content area */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentTape}
            className="absolute inset-0 flex flex-col items-center justify-center p-6"
            initial={{ opacity: 0, filter: 'blur(4px)' }}
            animate={{
              opacity: isPlaying ? 1 : 0.3,
              filter: isPlaying ? 'blur(0px)' : 'blur(2px)',
            }}
            exit={{ opacity: 0, filter: 'blur(4px)' }}
            transition={{ duration: 0.8 }}
          >
            {/* Tape label */}
            <p className="text-[10px] font-mono text-amber-500/60 uppercase tracking-widest mb-4">
              {tape.label}
            </p>

            {/* Content */}
            <p className="text-sm text-white/50 font-serif italic leading-relaxed text-center max-w-[280px]">
              {tape.content}
            </p>

            {/* Timestamp */}
            <p className="text-[9px] font-mono text-white/15 mt-4">
              {isPlaying ? '▶ PLAY' : '■ STOP'} · {String(currentTape + 1).padStart(2, '0')}/{String(vhsMemories.length).padStart(2, '0')}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Static overlay when not playing */}
        {!isPlaying && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\' opacity=\'0.05\'/%3E%3C/svg%3E")',
              opacity: 0.3,
            }}
          />
        )}

        {/* REC indicator */}
        <div className="absolute top-3 right-3 flex items-center gap-1">
          <motion.div
            className="w-1.5 h-1.5 rounded-full"
            style={{ background: isPlaying ? '#ff4444' : '#444' }}
            animate={isPlaying ? { opacity: [1, 0.3, 1] } : {}}
            transition={isPlaying ? { duration: 1, repeat: Infinity } : {}}
          />
          <span className="text-[8px] font-mono" style={{ color: isPlaying ? '#ff4444' : '#444' }}>
            REC
          </span>
        </div>

        {/* VHS tracking bar */}
        <motion.div
          className="absolute left-0 right-0 h-2"
          style={{
            top: `${30 + Math.sin(Date.now() * 0.001) * 20}%`,
            background: 'linear-gradient(0deg, transparent, rgba(255,255,255,0.03), transparent)',
          }}
          animate={{ opacity: isPlaying ? [0, 0.5, 0] : 0 }}
          transition={{ duration: 3, repeat: Infinity }}
        />
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-3">
        <button
          onClick={prevTape}
          className="text-xs text-white/30 hover:text-white/60 transition-colors py-2 px-3 font-mono"
        >
          ⏮ REW
        </button>
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className="glass rounded-xl py-2 px-5 text-sm text-white/50 hover:text-white/80 transition-colors font-mono"
        >
          {isPlaying ? '⏸ PAUSE' : '▶ PLAY'}
        </button>
        <button
          onClick={nextTape}
          className="text-xs text-white/30 hover:text-white/60 transition-colors py-2 px-3 font-mono"
        >
          FF ⏭
        </button>
      </div>

      <p className="text-[10px] text-white/15 text-center mt-3 font-mono">
        TAPES: {vhsMemories.length} · FORMAT: EMOTIONAL-VHS
      </p>
    </Modal>
  );
}
