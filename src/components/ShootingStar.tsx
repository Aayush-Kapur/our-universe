'use client';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { rareMessages } from '@/lib/data';
import { pickRandom, shouldTrigger } from '@/lib/engine';

export default function ShootingStar() {
  const [stars, setStars] = useState<{ id: number; x: number; y: number; angle: number }[]>([]);
  const idRef = useRef(0);

  useEffect(() => {
    const interval = setInterval(() => {
      // 5% chance every 20 seconds
      if (shouldTrigger(0.05)) {
        const newStar = {
          id: idRef.current++,
          x: Math.random() * 80,
          y: Math.random() * 30,
          angle: 30 + Math.random() * 30,
        };
        setStars(prev => [...prev, newStar]);
        setTimeout(() => {
          setStars(prev => prev.filter(s => s.id !== newStar.id));
        }, 1500);
      }
    }, 20000);

    // Trigger one early for delight
    setTimeout(() => {
      const newStar = { id: idRef.current++, x: 20 + Math.random() * 50, y: 5 + Math.random() * 20, angle: 35 };
      setStars(prev => [...prev, newStar]);
      setTimeout(() => setStars(prev => prev.filter(s => s.id !== newStar.id)), 1500);
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-[2] pointer-events-none overflow-hidden">
      <AnimatePresence>
        {stars.map((star) => (
          <motion.div
            key={star.id}
            className="absolute"
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              transform: `rotate(${star.angle}deg)`,
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 1, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2 }}
          >
            {/* Star head */}
            <motion.div
              className="w-2 h-2 rounded-full bg-white"
              style={{
                boxShadow: '0 0 10px #fff, 0 0 20px #fff, 0 0 40px rgba(184,169,201,0.5)',
              }}
              animate={{
                x: [0, 200, 350],
                y: [0, 120, 220],
              }}
              transition={{ duration: 1.2, ease: 'easeIn' }}
            />
            {/* Trail */}
            <motion.div
              className="absolute top-0.5 left-0 h-0.5 rounded-full"
              style={{
                background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.6), white)',
              }}
              animate={{
                width: [0, 100, 0],
                x: [0, 100, 300],
                y: [0, 60, 180],
                opacity: [0, 0.8, 0],
              }}
              transition={{ duration: 1.2, ease: 'easeIn' }}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
