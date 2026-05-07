'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { dreamJournalEntries } from '@/lib/data';
import { pickRandom } from '@/lib/engine';
import Modal from './ui/Modal';

interface DreamJournalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function DreamJournal({ isOpen, onClose }: DreamJournalProps) {
  const [currentEntry, setCurrentEntry] = useState(0);
  const [direction, setDirection] = useState(1);

  const next = () => {
    setDirection(1);
    setCurrentEntry(prev => (prev + 1) % dreamJournalEntries.length);
  };

  const prev = () => {
    setDirection(-1);
    setCurrentEntry(prev => (prev - 1 + dreamJournalEntries.length) % dreamJournalEntries.length);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="text-center">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <span className="text-3xl">📖</span>
          <h2 className="text-xl font-serif text-white/90 mt-3 mb-1 text-glow">
            Dream Journal
          </h2>
          <p className="text-xs text-white/30 mb-8">fragments of futures we&apos;ll build</p>
        </motion.div>

        <div className="relative min-h-[120px] flex items-center justify-center">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentEntry}
              custom={direction}
              initial={{ opacity: 0, x: direction * 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -40 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="px-4"
            >
              <p className="text-base md:text-lg text-white/70 font-serif italic leading-relaxed">
                &ldquo;{dreamJournalEntries[currentEntry]}&rdquo;
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-center gap-6 mt-8">
          <motion.button
            onClick={prev}
            className="w-10 h-10 rounded-full glass flex items-center justify-center text-white/40 hover:text-white/80 transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            ←
          </motion.button>
          <span className="text-xs text-white/20">
            {currentEntry + 1} / {dreamJournalEntries.length}
          </span>
          <motion.button
            onClick={next}
            className="w-10 h-10 rounded-full glass flex items-center justify-center text-white/40 hover:text-white/80 transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            →
          </motion.button>
        </div>
      </div>
    </Modal>
  );
}
