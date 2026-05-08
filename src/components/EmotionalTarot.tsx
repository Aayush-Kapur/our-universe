'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { emotionalTarotCards } from '@/lib/data';
import { getDailySeed, seededRandom, loadState, saveState } from '@/lib/engine';
import Modal from './ui/Modal';

interface EmotionalTarotProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function EmotionalTarot({ isOpen, onClose }: EmotionalTarotProps) {
  const [card, setCard] = useState(emotionalTarotCards[0]);
  const [flipped, setFlipped] = useState(false);
  const [alreadyPulled, setAlreadyPulled] = useState(false);
  const [collectedCount, setCollectedCount] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    // Daily seeded card
    const rng = seededRandom(getDailySeed() + 333);
    const todayCard = emotionalTarotCards[Math.floor(rng() * emotionalTarotCards.length)];
    setCard(todayCard);
    setFlipped(false);

    // Check if already pulled today
    const state = loadState();
    const today = new Date().toISOString().split('T')[0];
    if (state.lastTarotPull === today) {
      setAlreadyPulled(true);
      setFlipped(true);
    } else {
      setAlreadyPulled(false);
    }

    // Count collected
    setCollectedCount(state.collectedTarot.length);
  }, [isOpen]);

  const pullCard = () => {
    if (alreadyPulled) return;
    setFlipped(true);
    setAlreadyPulled(true);

    // Save pull
    const state = loadState();
    const today = new Date().toISOString().split('T')[0];
    state.lastTarotPull = today;
    if (!state.collectedTarot.includes(card.id)) {
      state.collectedTarot.push(card.id);
    }
    saveState(state);
    setCollectedCount(state.collectedTarot.length);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="text-center mb-4">
        <h2 className="text-xl font-serif text-white/90 text-glow">✨ Emotional Tarot</h2>
        <p className="text-xs text-white/30">one card per night · {collectedCount}/{emotionalTarotCards.length} collected</p>
      </div>

      {/* Card */}
      <div className="flex justify-center mb-6">
        <motion.div
          className="relative cursor-pointer"
          style={{ perspective: 800, width: 180, height: 270 }}
          onClick={pullCard}
          whileHover={!alreadyPulled ? { scale: 1.03 } : {}}
          whileTap={!alreadyPulled ? { scale: 0.97 } : {}}
        >
          <motion.div
            className="absolute inset-0"
            style={{ transformStyle: 'preserve-3d' }}
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Card Back */}
            <div
              className="absolute inset-0 rounded-2xl flex items-center justify-center"
              style={{
                backfaceVisibility: 'hidden',
                background: 'linear-gradient(135deg, #1a1030 0%, #0d0820 50%, #1a1030 100%)',
                border: '1px solid rgba(184,169,201,0.2)',
                boxShadow: '0 0 30px rgba(184,169,201,0.1)',
              }}
            >
              <div className="text-center">
                <motion.div
                  className="text-4xl mb-2"
                  animate={{ rotate: [0, 5] }}
                  transition={{ duration: 2, repeat: Infinity, repeatType: 'reverse' as const, ease: 'easeInOut' }}
                >
                  ✦
                </motion.div>
                <p className="text-[10px] text-white/20 uppercase tracking-widest">tap to reveal</p>
                <div className="mt-4 flex gap-1 justify-center">
                  {[0, 1, 2].map(i => (
                    <motion.div
                      key={i}
                      className="w-1 h-1 rounded-full bg-white/15"
                      animate={{ opacity: [0.1, 0.4] }}
                      transition={{ duration: 1, delay: i * 0.5, repeat: Infinity, repeatType: 'reverse' as const, ease: 'easeInOut' }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Card Front */}
            <div
              className="absolute inset-0 rounded-2xl p-5 flex flex-col items-center justify-center"
              style={{
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
                background: 'linear-gradient(135deg, #15102a 0%, #0a0818 50%, #15102a 100%)',
                border: '1px solid rgba(184,169,201,0.25)',
                boxShadow: '0 0 40px rgba(184,169,201,0.15), inset 0 0 30px rgba(184,169,201,0.03)',
              }}
            >
              <motion.div
                className="text-5xl mb-3"
                initial={{ scale: 0 }}
                animate={flipped ? { scale: 1 } : {}}
                transition={{ delay: 0.4, duration: 0.6, type: 'spring' }}
              >
                {card.emoji}
              </motion.div>
              <h3 className="text-sm font-serif text-white/80 mb-3 text-glow">{card.name}</h3>
              <p className="text-[10px] text-white/40 text-center leading-relaxed font-serif italic px-1">
                {card.meaning}
              </p>
              <div className="mt-3 pt-2 border-t border-white/5 w-full">
                <p className="text-[9px] text-white/25 text-center uppercase tracking-wider">tonight&apos;s advice</p>
                <p className="text-[10px] text-white/50 text-center mt-1 font-serif">{card.advice}</p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {alreadyPulled && (
        <motion.p
          className="text-[10px] text-white/20 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          you&apos;ve drawn tonight&apos;s card · return tomorrow for another
        </motion.p>
      )}
    </Modal>
  );
}
