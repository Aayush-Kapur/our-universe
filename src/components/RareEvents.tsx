'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { rareMessages, companionMessages, midnightMessages, welcomeBackMessages } from '@/lib/data';
import { pickRandom, shouldTrigger, isAfterMidnight, isReturningVisitor, recordVisit } from '@/lib/engine';

export default function RareEvents() {
  const [event, setEvent] = useState<{ type: string; message: string } | null>(null);
  const [catVisible, setCatVisible] = useState(false);
  const [companionVisible, setCompanionVisible] = useState(false);
  const [vhsGlitch, setVhsGlitch] = useState(false);
  const [polaroidFalling, setPolaroidFalling] = useState(false);
  const [welcomeMsg, setWelcomeMsg] = useState<string | null>(null);

  // Welcome back + visit recording
  useEffect(() => {
    const state = recordVisit();
    if (state.visitCount > 1) {
      setTimeout(() => {
        setWelcomeMsg(pickRandom(welcomeBackMessages));
        setTimeout(() => setWelcomeMsg(null), 5000);
      }, 3000);
    }
  }, []);

  // Midnight message
  useEffect(() => {
    if (isAfterMidnight()) {
      setTimeout(() => {
        setEvent({ type: 'midnight', message: pickRandom(midnightMessages) });
        setTimeout(() => setEvent(null), 6000);
      }, 15000);
    }
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      // 1% rare universe event
      if (shouldTrigger(0.01)) {
        setEvent({ type: 'rare', message: pickRandom(rareMessages) });
        setTimeout(() => setEvent(null), 6000);
      }
      // 3% hidden cat
      else if (shouldTrigger(0.03)) {
        setCatVisible(true);
        setTimeout(() => setCatVisible(false), 15000);
      }
      // 2% companion creature (Mochi)
      else if (shouldTrigger(0.02)) {
        setCompanionVisible(true);
        setEvent({ type: 'companion', message: pickRandom(companionMessages) });
        setTimeout(() => { setCompanionVisible(false); setEvent(null); }, 8000);
      }
      // 1% VHS glitch
      else if (shouldTrigger(0.01)) {
        setVhsGlitch(true);
        setTimeout(() => setVhsGlitch(false), 2000);
      }
      // 1% falling polaroid
      else if (shouldTrigger(0.01)) {
        setPolaroidFalling(true);
        setTimeout(() => setPolaroidFalling(false), 6000);
      }
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {/* Welcome back message */}
      <AnimatePresence>
        {welcomeMsg && (
          <motion.div
            className="fixed top-8 left-1/2 -translate-x-1/2 z-50"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="glass-strong rounded-2xl px-6 py-4 text-center glow-soft">
              <p className="text-sm text-white/70 font-light font-serif italic">{welcomeMsg}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Rare event / companion notification */}
      <AnimatePresence>
        {event && !welcomeMsg && (
          <motion.div
            className="fixed top-8 left-1/2 -translate-x-1/2 z-50"
            initial={{ opacity: 0, y: -30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="glass-strong rounded-2xl px-6 py-4 text-center glow-soft">
              <p className="text-sm text-white/80 font-light">{event.message}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hidden cat walking across screen */}
      <AnimatePresence>
        {catVisible && (
          <motion.div
            className="fixed bottom-20 z-20 pointer-events-none"
            initial={{ x: -100 }}
            animate={{ x: typeof window !== 'undefined' ? window.innerWidth + 100 : 2000 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 15, ease: 'linear' }}
          >
            <span className="text-2xl" style={{ display: 'inline-block', transform: 'scaleX(-1)' }}>🐈‍⬛</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Companion creature - Mochi (a small glowing spirit) */}
      <AnimatePresence>
        {companionVisible && (
          <motion.div
            className="fixed z-20 pointer-events-none"
            initial={{ opacity: 0, x: '80vw', y: '60vh' }}
            animate={{
              opacity: [0, 0.8, 0.8, 0],
              x: ['80vw', '70vw', '60vw', '50vw'],
              y: ['60vh', '55vh', '58vh', '50vh'],
            }}
            transition={{ duration: 8, ease: 'easeInOut' }}
          >
            <div className="relative">
              <div className="w-5 h-5 rounded-full bg-white/40 animate-breathe" style={{
                boxShadow: '0 0 15px rgba(184,169,201,0.5), 0 0 30px rgba(184,169,201,0.2)',
              }} />
              <div className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-white/30 animate-twinkle" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* VHS Glitch overlay */}
      <AnimatePresence>
        {vhsGlitch && (
          <motion.div
            className="fixed inset-0 z-40 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="w-full h-full" style={{
              background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.02) 2px, rgba(255,255,255,0.02) 4px)',
              animation: 'vhsScan 0.3s linear infinite',
            }}>
              <motion.div
                className="absolute left-0 right-0 h-1 bg-white/10"
                animate={{ top: ['0%', '100%'] }}
                transition={{ duration: 0.5, repeat: 3, ease: 'linear' }}
              />
            </div>
            <motion.p
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white/20 font-serif italic text-sm"
              animate={{ opacity: [0, 0.5, 0] }}
              transition={{ duration: 2 }}
            >
              a memory is trying to surface...
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Falling polaroid */}
      <AnimatePresence>
        {polaroidFalling && (
          <motion.div
            className="fixed z-30 pointer-events-none"
            initial={{ top: '-10%', left: '40%', rotate: -15, opacity: 0 }}
            animate={{
              top: ['- 10%', '40%', '110%'],
              rotate: [-15, 5, -10],
              opacity: [0, 0.8, 0],
            }}
            transition={{ duration: 6, ease: 'easeIn' }}
          >
            <div className="w-20 h-24 bg-white/80 rounded-sm p-1.5 shadow-lg">
              <div className="w-full h-14 bg-gradient-to-br from-amber-900/30 via-purple-900/20 to-blue-900/30 rounded-sm" />
              <p className="text-[6px] text-gray-500 text-center mt-1 font-serif">Jimmy & Gudiya</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
