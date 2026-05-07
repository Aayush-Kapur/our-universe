'use client';
import { motion } from 'framer-motion';
import { MoodType, moodConfig } from '@/lib/data';

interface MoodEngineProps {
  mood: MoodType;
  onMoodChange: (mood: MoodType) => void;
  isOpen: boolean;
  onToggle: () => void;
}

const moods: MoodType[] = ['cozy', 'sleepy', 'missing-you', 'happy', 'emotional', 'chaotic', 'rainy-night', 'calm'];

export default function MoodEngine({ mood, onMoodChange, isOpen, onToggle }: MoodEngineProps) {
  return (
    <div className="fixed bottom-4 sm:bottom-6 left-16 sm:left-20 z-40">
      {/* Toggle Button */}
      <motion.button
        onClick={onToggle}
        className="glass rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center text-lg sm:text-xl hover:bg-white/10 transition-colors duration-300"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        title="Change mood"
      >
        {moodConfig[mood].emoji}
      </motion.button>

      {/* Mood Panel */}
      <motion.div
        className="absolute bottom-14 sm:bottom-16 left-0 glass-strong rounded-2xl p-3 sm:p-4 min-w-[180px] sm:min-w-[200px]"
        initial={false}
        animate={{
          opacity: isOpen ? 1 : 0,
          scale: isOpen ? 1 : 0.9,
          y: isOpen ? 0 : 10,
          pointerEvents: isOpen ? 'auto' as const : 'none' as const,
        }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        <p className="text-[10px] sm:text-xs text-white/40 uppercase tracking-widest mb-2 sm:mb-3 font-light">How are you feeling?</p>
        <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
          {moods.map((m) => {
            const conf = moodConfig[m];
            const isActive = mood === m;
            return (
              <motion.button
                key={m}
                onClick={() => {
                  onMoodChange(m);
                  onToggle();
                }}
                className={`
                  flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-2 rounded-xl text-xs sm:text-sm font-light
                  transition-all duration-300
                  ${isActive
                    ? 'bg-white/10 text-white border border-white/20'
                    : 'text-white/50 hover:text-white/80 hover:bg-white/5 border border-transparent'
                  }
                `}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                <span>{conf.emoji}</span>
                <span className="truncate">{conf.label}</span>
              </motion.button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
