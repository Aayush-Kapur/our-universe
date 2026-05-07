'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { floatingQuotes, MoodType } from '@/lib/data';
import { pickRandom } from '@/lib/engine';
import { useRandomInterval } from '@/lib/hooks';

interface FloatingQuotesProps {
  mood: MoodType;
}

interface ActiveQuote {
  id: number;
  text: string;
  x: number;
  y: number;
}

let quoteId = 0;

export default function FloatingQuotes({ mood }: FloatingQuotesProps) {
  const [quotes, setQuotes] = useState<ActiveQuote[]>([]);

  useRandomInterval(() => {
    const newQuote: ActiveQuote = {
      id: quoteId++,
      text: pickRandom(floatingQuotes),
      x: 10 + Math.random() * 60,
      y: 20 + Math.random() * 60,
    };
    setQuotes(prev => [...prev.slice(-2), newQuote]);

    // Auto-remove after animation
    setTimeout(() => {
      setQuotes(prev => prev.filter(q => q.id !== newQuote.id));
    }, 10000);
  }, 12000, 25000);

  return (
    <div className="fixed inset-0 z-[3] pointer-events-none">
      <AnimatePresence>
        {quotes.map((quote) => (
          <motion.div
            key={quote.id}
            className="absolute"
            style={{ left: `${quote.x}%`, top: `${quote.y}%` }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 0.4, y: -30 }}
            exit={{ opacity: 0, y: -60 }}
            transition={{ duration: 8, ease: 'easeOut' }}
          >
            <p className="text-sm md:text-base font-serif italic text-white/30 text-glow whitespace-nowrap">
              {quote.text}
            </p>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
