'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { jimmyFMBroadcasts } from '@/lib/data';
import { pickRandom, getDailySeed, seededRandom, getNightlyEvent } from '@/lib/engine';

const SHOW_TYPES = ['late-night-thoughts', 'midnight-dedications', 'the-quiet-hour', 'jimmys-favorites'] as const;
type ShowType = typeof SHOW_TYPES[number];

const showLabels: Record<ShowType, string> = {
  'late-night-thoughts': 'Late Night Thoughts',
  'midnight-dedications': 'Midnight Dedications',
  'the-quiet-hour': 'The Quiet Hour',
  'jimmys-favorites': "Jimmy's Favorites",
};

export default function JimmyFM() {
  const [isOn, setIsOn] = useState(false);
  const [show, setShow] = useState<ShowType>('late-night-thoughts');
  const [currentSegment, setCurrentSegment] = useState('');
  const [segmentIndex, setSegmentIndex] = useState(0);
  const [segments, setSegments] = useState<string[]>([]);
  const [frequency, setFrequency] = useState('98.7');
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Select tonight's show based on daily seed
  useEffect(() => {
    const rng = seededRandom(getDailySeed() + 777);
    const tonightShow = SHOW_TYPES[Math.floor(rng() * SHOW_TYPES.length)];
    setShow(tonightShow);
    setFrequency((87 + rng() * 20).toFixed(1));
  }, []);

  // Load broadcast segments
  useEffect(() => {
    if (!isOn) return;

    const loadBroadcast = async () => {
      // Try AI generation first
      try {
        const nightEvent = getNightlyEvent();
        const res = await fetch('/api/broadcast', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ showType: show, nightEvent }),
        });
        const data = await res.json();

        if (!data.fallback && data.segments?.length > 0) {
          setSegments(data.segments);
          setCurrentSegment(data.segments[0]);
          return;
        }
      } catch {
        // Fall through to static content
      }

      // Static fallback
      const pool = jimmyFMBroadcasts[show] || jimmyFMBroadcasts['late-night-thoughts'];
      setSegments(pool);
      setCurrentSegment(pool[0]);
    };

    loadBroadcast();
  }, [isOn, show]);

  // Rotate segments
  useEffect(() => {
    if (!isOn || segments.length === 0) return;

    intervalRef.current = setInterval(() => {
      setSegmentIndex(prev => {
        const next = (prev + 1) % segments.length;
        setCurrentSegment(segments[next]);
        return next;
      });
    }, 12000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isOn, segments]);

  const toggleRadio = useCallback(() => {
    setIsOn(prev => !prev);
    setSegmentIndex(0);
  }, []);

  const nextShow = useCallback(() => {
    const currentIdx = SHOW_TYPES.indexOf(show);
    const next = SHOW_TYPES[(currentIdx + 1) % SHOW_TYPES.length];
    setShow(next);
    setSegmentIndex(0);
  }, [show]);

  return (
    <>
      {/* Radio toggle button */}
      <motion.button
        className="fixed bottom-4 right-3 sm:bottom-6 sm:right-6 z-30"
        onClick={toggleRadio}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <div className={`relative rounded-full p-2.5 sm:p-3 transition-all duration-500 ${isOn ? 'glass-strong' : 'glass'}`}>
          <span className="text-lg sm:text-xl">{isOn ? '📻' : '📻'}</span>
          {/* Radio signal waves */}
          {isOn && (
            <>
              <motion.div
                className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-red-400"
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
              />
              {[0, 1].map(i => (
                <motion.div
                  key={i}
                  className="absolute rounded-full border border-white/10"
                  style={{
                    top: -4 - i * 5,
                    right: -4 - i * 5,
                    width: 10 + i * 10,
                    height: 10 + i * 10,
                  }}
                  animate={{ opacity: [0.2, 0, 0.2], scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, delay: i * 0.3, repeat: Infinity }}
                />
              ))}
            </>
          )}
        </div>
      </motion.button>

      {/* Radio Panel */}
      <AnimatePresence>
        {isOn && (
          <motion.div
            className="fixed bottom-16 sm:bottom-20 right-3 sm:right-6 z-30 w-[250px] sm:w-[280px]"
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="glass-strong rounded-2xl p-4 border border-white/10">
              {/* Radio header */}
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-[9px] text-white/20 uppercase tracking-[0.2em]">jimmy fm</p>
                  <p className="text-xs text-amber-400/60 font-mono">{frequency} MHz</p>
                </div>
                <motion.div
                  className="w-2 h-2 rounded-full bg-amber-400/60"
                  animate={{ opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              </div>

              {/* Frequency visualizer */}
              <div className="flex items-end gap-px h-6 mb-3">
                {Array.from({ length: 20 }).map((_, i) => (
                  <motion.div
                    key={i}
                    className="flex-1 rounded-sm"
                    style={{
                      background: `rgba(255, 180, 80, ${0.15 + (i % 3) * 0.1})`,
                    }}
                    animate={{
                      height: [`${4 + Math.random() * 12}px`, `${4 + Math.random() * 20}px`, `${4 + Math.random() * 12}px`],
                    }}
                    transition={{
                      duration: 0.5 + Math.random() * 0.5,
                      repeat: Infinity,
                      delay: i * 0.05,
                    }}
                  />
                ))}
              </div>

              {/* Current show */}
              <button
                onClick={nextShow}
                className="w-full text-left mb-2"
              >
                <p className="text-[9px] text-white/20 uppercase tracking-wider">
                  now playing · tap to change
                </p>
                <p className="text-xs text-white/50">{showLabels[show]}</p>
              </button>

              {/* Broadcast text */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={segmentIndex}
                  className="glass rounded-xl p-3"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.8 }}
                >
                  <p className="text-xs text-white/50 font-serif italic leading-relaxed">
                    &ldquo;{currentSegment}&rdquo;
                  </p>
                </motion.div>
              </AnimatePresence>

              {/* Progress dots */}
              <div className="flex justify-center gap-1 mt-2">
                {segments.slice(0, 8).map((_, i) => (
                  <div
                    key={i}
                    className={`w-1 h-1 rounded-full transition-colors ${i === segmentIndex % segments.length ? 'bg-amber-400/50' : 'bg-white/10'}`}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
