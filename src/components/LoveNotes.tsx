'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { loveNotes, MoodType } from '@/lib/data';
import { pickRandom, getMoodNoteCategories } from '@/lib/engine';

interface LoveNotesProps {
  mood: MoodType;
}

export default function LoveNotes({ mood }: LoveNotesProps) {
  const [note, setNote] = useState('');
  const [category, setCategory] = useState('');
  const [key, setKey] = useState(0);

  const getNote = () => {
    const categories = getMoodNoteCategories(mood);
    const cat = pickRandom(categories) as keyof typeof loveNotes;
    const selected = pickRandom(loveNotes[cat]);
    setNote(selected);
    setCategory(cat);
    setKey(prev => prev + 1);
  };

  useEffect(() => {
    getNote();
  }, [mood]);

  useEffect(() => {
    const interval = setInterval(getNote, 15000);
    return () => clearInterval(interval);
  }, [mood]);

  return (
    <motion.div
      className="fixed bottom-20 right-3 sm:bottom-6 sm:right-6 z-30 max-w-[70vw] sm:max-w-xs"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 2, duration: 1 }}
    >
      <div className="glass rounded-2xl p-3 sm:p-4 animate-float-slow cursor-pointer" onClick={getNote}>
        <p className="text-xs text-white/30 uppercase tracking-widest mb-2 font-light">
          💌 {category.replace(/([A-Z])/g, ' $1').trim()}
        </p>
        <AnimatePresence mode="wait">
          <motion.p
            key={key}
            className="text-sm text-white/70 font-light leading-relaxed font-serif italic"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.6 }}
          >
            "{note}"
          </motion.p>
        </AnimatePresence>
        <p className="text-[10px] text-white/20 mt-2 text-right">tap for another ✦</p>
      </div>
    </motion.div>
  );
}
