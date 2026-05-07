'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { openWhenLetters } from '@/lib/data';
import Modal from './ui/Modal';

interface OpenWhenLettersProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function OpenWhenLetters({ isOpen, onClose }: OpenWhenLettersProps) {
  const [selectedLetter, setSelectedLetter] = useState<number | null>(null);
  const [openedLetters, setOpenedLetters] = useState<Set<number>>(new Set());

  const handleOpen = (index: number) => {
    setOpenedLetters(prev => new Set(prev).add(index));
    setSelectedLetter(index);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <AnimatePresence mode="wait">
        {selectedLetter !== null ? (
          <motion.div
            key="letter-content"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
          >
            <button
              onClick={() => setSelectedLetter(null)}
              className="text-white/40 hover:text-white/70 text-sm mb-4 flex items-center gap-1 transition-colors"
            >
              ← back to letters
            </button>
            <div className="text-center mb-4">
              <span className="text-3xl">{openWhenLetters[selectedLetter].emoji}</span>
            </div>
            <h3 className="text-lg font-serif text-white/90 text-center mb-6">
              {openWhenLetters[selectedLetter].title}
            </h3>
            <p className="text-sm text-white/70 font-light leading-relaxed whitespace-pre-line">
              {openWhenLetters[selectedLetter].message}
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="letter-list"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
          >
            <h2 className="text-xl font-serif text-white/90 mb-1 text-center text-glow">
              Open When…
            </h2>
            <p className="text-xs text-white/30 text-center mb-6">letters for your heart</p>
            <div className="grid grid-cols-1 gap-3 max-h-[50vh] overflow-y-auto pr-1">
              {openWhenLetters.map((letter, i) => (
                <motion.button
                  key={i}
                  onClick={() => handleOpen(i)}
                  className={`
                    flex items-center gap-3 p-3 rounded-xl text-left transition-all duration-300
                    ${openedLetters.has(i) 
                      ? 'glass border border-white/10' 
                      : 'glass hover:bg-white/5 border border-white/5 hover:border-white/15'
                    }
                  `}
                  whileHover={{ scale: 1.02, x: 4 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <span className="text-xl">{letter.emoji}</span>
                  <div>
                    <p className="text-sm text-white/80 font-light">{letter.title}</p>
                    {openedLetters.has(i) && (
                      <p className="text-[10px] text-white/30 mt-0.5">opened ✦</p>
                    )}
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Modal>
  );
}
