'use client';
import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useHasMounted, useMousePosition } from '@/lib/hooks';
import { personalizedTitles } from '@/lib/data';
import { pickRandom, isReturningVisitor } from '@/lib/engine';

export default function LandingPage() {
  const router = useRouter();
  const mounted = useHasMounted();
  const mouse = useMousePosition();
  const [phase, setPhase] = useState(0);
  const [entering, setEntering] = useState(false);

  const title = useMemo(() => {
    if (!mounted) return 'Our Universe';
    // Returning visitors occasionally get personalized titles
    if (isReturningVisitor() && Math.random() > 0.5) {
      return pickRandom(personalizedTitles.filter(t => t !== 'Our Universe'));
    }
    return 'Our Universe';
  }, [mounted]);

  const subtitle = useMemo(() => {
    if (!mounted) return 'A place made only for you.';
    const options = [
      'A place made only for you.',
      'A place made only for Gudiya.',
      'Built quietly, by Jimmy.',
      'A universe that remembers you.',
      'Come in. The stars were waiting.',
    ];
    if (isReturningVisitor()) {
      return pickRandom(options);
    }
    return 'A place made only for you.';
  }, [mounted]);

  useEffect(() => {
    if (!mounted) return;
    const timers = [
      setTimeout(() => setPhase(1), 500),
      setTimeout(() => setPhase(2), 2000),
      setTimeout(() => setPhase(3), 3500),
      setTimeout(() => setPhase(4), 5500),
    ];
    return () => timers.forEach(clearTimeout);
  }, [mounted]);

  const bgStars = useMemo(() =>
    Array.from({ length: 150 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 0.5 + Math.random() * 2,
      delay: Math.random() * 3,
      duration: 2 + Math.random() * 3,
      opacity: 0.2 + Math.random() * 0.6,
      depth: Math.random(),
    }))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  , [mounted]);

  const handleEnter = () => {
    setEntering(true);
    setTimeout(() => router.push('/universe'), 1200);
  };

  if (!mounted) return <div className="min-h-screen bg-[#050510]" />;

  // Parallax offset from mouse
  const px = (mouse.x / window.innerWidth - 0.5) * 2;
  const py = (mouse.y / window.innerHeight - 0.5) * 2;

  return (
    <motion.div
      className="min-h-screen relative overflow-hidden flex items-center justify-center"
      style={{
        background: 'radial-gradient(ellipse at 50% 50%, #0d0d2a 0%, #080818 40%, #050510 100%)',
      }}
      animate={entering ? { scale: 3, opacity: 0 } : {}}
      transition={{ duration: 1.2, ease: [0.76, 0, 0.24, 1] }}
    >
      {/* Stars with parallax depth */}
      <AnimatePresence>
        {phase >= 1 && (
          <div className="absolute inset-0">
            {bgStars.map((star) => (
              <motion.div
                key={star.id}
                className="absolute rounded-full bg-white"
                style={{
                  left: `calc(${star.x}% + ${px * star.depth * 8}px)`,
                  top: `calc(${star.y}% + ${py * star.depth * 8}px)`,
                  width: star.size,
                  height: star.size,
                }}
                initial={{ opacity: 0 }}
                animate={{
                  opacity: [0, star.opacity, star.opacity * 0.4, star.opacity],
                }}
                transition={{
                  delay: star.delay,
                  duration: star.duration,
                  repeat: Infinity,
                  repeatType: 'reverse',
                }}
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Moon with parallax */}
      {phase >= 1 && (
        <motion.div
          className="absolute"
          style={{
            top: `calc(12% + ${py * -5}px)`,
            right: `calc(15% + ${px * -5}px)`,
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          transition={{ duration: 3, delay: 1 }}
        >
          <div
            className="w-16 h-16 rounded-full"
            style={{
              background: 'radial-gradient(circle at 35% 35%, #f5f0ff 0%, #d4c8e8 60%, #b8a9c9 100%)',
              boxShadow: '0 0 40px rgba(245,240,255,0.3), 0 0 80px rgba(184,169,201,0.15), 0 0 120px rgba(184,169,201,0.05)',
            }}
          />
        </motion.div>
      )}

      {/* Nebula glow with parallax */}
      <motion.div
        className="absolute w-[600px] h-[600px] rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(45,27,105,0.15) 0%, transparent 70%)',
          top: `calc(30% + ${py * -10}px)`,
          left: `calc(20% + ${px * -10}px)`,
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: phase >= 1 ? 1 : 0 }}
        transition={{ duration: 4 }}
      />

      {/* Second nebula */}
      <motion.div
        className="absolute w-[400px] h-[400px] rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(105,27,80,0.1) 0%, transparent 70%)',
          bottom: `calc(10% + ${py * 5}px)`,
          right: `calc(10% + ${px * 5}px)`,
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: phase >= 1 ? 0.6 : 0 }}
        transition={{ duration: 5, delay: 1 }}
      />

      {/* Content */}
      <div className="relative z-10 text-center px-4">
        <AnimatePresence>
          {phase >= 2 && (
            <motion.h1
              className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-serif text-white/90 mb-4 sm:mb-6 text-glow-strong px-2"
              initial={{ opacity: 0, y: 30, filter: 'blur(10px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
            >
              {title}
            </motion.h1>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {phase >= 3 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="text-sm sm:text-base px-4"
            >
              <TypewriterText text={subtitle} />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {phase >= 4 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.3 }}
              className="mt-8 sm:mt-12"
            >
              <motion.button
                onClick={handleEnter}
                className="relative px-8 sm:px-10 py-3 sm:py-4 rounded-full glass text-white/70 hover:text-white font-light tracking-[0.2em] text-xs sm:text-sm uppercase transition-all duration-500"
                whileHover={{
                  scale: 1.05,
                  boxShadow: '0 0 40px rgba(184, 169, 201, 0.3), 0 0 80px rgba(184, 169, 201, 0.1)',
                }}
                whileTap={{ scale: 0.97 }}
                animate={{
                  boxShadow: [
                    '0 0 20px rgba(184, 169, 201, 0.1)',
                    '0 0 40px rgba(184, 169, 201, 0.2)',
                    '0 0 20px rgba(184, 169, 201, 0.1)',
                  ],
                }}
                transition={{
                  boxShadow: { duration: 3, repeat: Infinity, ease: 'easeInOut' },
                }}
              >
                Enter
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom fog */}
      <div
        className="absolute bottom-0 left-0 right-0 h-32 z-[1]"
        style={{ background: 'linear-gradient(to top, rgba(5,5,16,0.8) 0%, transparent 100%)' }}
      />
    </motion.div>
  );
}

function TypewriterText({ text }: { text: string }) {
  const [displayed, setDisplayed] = useState('');
  const [cursor, setCursor] = useState(true);

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      if (i < text.length) {
        setDisplayed(text.slice(0, i + 1));
        i++;
      } else {
        clearInterval(interval);
        setTimeout(() => setCursor(false), 2000);
      }
    }, 80);
    return () => clearInterval(interval);
  }, [text]);

  return (
    <p className="text-lg md:text-xl text-white/40 font-light tracking-wide">
      {displayed}
      {cursor && <span className="animate-pulse ml-0.5">|</span>}
    </p>
  );
}
