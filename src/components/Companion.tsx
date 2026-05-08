'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { companionDialogue } from '@/lib/data';
import {
  loadState, saveState, recordCompanionInteraction,
  getCompanionStage, getCompanionAppearChance, isCompanionMissing,
  pickRandom, CompanionStage,
} from '@/lib/engine';

export default function Companion() {
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState('');
  const [position, setPosition] = useState({ x: 70, y: 50 });
  const [stage, setStage] = useState<CompanionStage>('spark');
  const [isMissing, setIsMissing] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const mouseRef = useRef({ x: 0, y: 0 });
  const posRef = useRef({ x: 70, y: 50 });

  // Initialize
  useEffect(() => {
    const state = loadState();
    const currentStage = getCompanionStage(state.companionBond);
    setStage(currentStage);
    setIsMissing(isCompanionMissing(state));

    // Show missing message immediately if applicable
    if (isCompanionMissing(state)) {
      setMessage(pickRandom(companionDialogue.missing));
      setVisible(true);
      setTimeout(() => setIsMissing(false), 6000);
    }
  }, []);

  // Periodic appearance check
  useEffect(() => {
    const interval = setInterval(() => {
      if (visible) return;

      const state = loadState();
      const chance = getCompanionAppearChance(state);

      if (Math.random() < chance) {
        const currentStage = getCompanionStage(state.companionBond);
        setStage(currentStage);
        setInteracted(false);

        // Pick dialogue based on stage
        const dialoguePool = companionDialogue[currentStage];
        setMessage(pickRandom(dialoguePool));

        // Random position
        setPosition({
          x: 20 + Math.random() * 55,
          y: 20 + Math.random() * 50,
        });
        posRef.current = { x: 20 + Math.random() * 55, y: 20 + Math.random() * 50 };
        setVisible(true);

        // Auto-hide based on stage (guardians stay longer)
        const duration = currentStage === 'guardian' ? 20000
          : currentStage === 'spirit' ? 15000
          : currentStage === 'orb' ? 10000
          : 6000;

        setTimeout(() => setVisible(false), duration);
      }
    }, 25000);

    return () => clearInterval(interval);
  }, [visible]);

  // Mouse tracking for spirit/guardian follow behavior
  useEffect(() => {
    if (stage !== 'spirit' && stage !== 'guardian') return;

    const handleMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('mousemove', handleMove);
    return () => window.removeEventListener('mousemove', handleMove);
  }, [stage]);

  // Loose follow for spirit/guardian
  useEffect(() => {
    if (!visible || (stage !== 'spirit' && stage !== 'guardian')) return;

    const interval = setInterval(() => {
      const mx = (mouseRef.current.x / window.innerWidth) * 100;
      const my = (mouseRef.current.y / window.innerHeight) * 100;
      const dx = mx - posRef.current.x;
      const dy = my - posRef.current.y;
      const ease = stage === 'guardian' ? 0.015 : 0.008;

      posRef.current = {
        x: posRef.current.x + dx * ease,
        y: posRef.current.y + dy * ease,
      };
      setPosition({ ...posRef.current });
    }, 50);

    return () => clearInterval(interval);
  }, [visible, stage]);

  const handleClick = useCallback(() => {
    if (interacted) return;
    setInteracted(true);

    const state = loadState();
    recordCompanionInteraction(state);

    const newStage = getCompanionStage(state.companionBond);
    setStage(newStage);

    // Bond response
    const responses = [
      "✦ Mochi glows brighter!",
      "✦ Mochi purrs with light.",
      `✦ Bond: ${state.companionBond}/100`,
      "✦ Mochi appreciates you.",
    ];
    setMessage(pickRandom(responses));
  }, [interacted]);

  // Visual rendering based on stage
  const renderCompanion = () => {
    switch (stage) {
      case 'spark':
        return (
          <motion.div
            className="w-2 h-2 rounded-full bg-white/50"
            animate={{
              opacity: [0.3, 0.8, 0.3],
              scale: [0.8, 1.2, 0.8],
            }}
            transition={{ duration: 2, repeat: Infinity }}
            style={{
              boxShadow: '0 0 8px rgba(255,255,255,0.3)',
            }}
          />
        );
      case 'orb':
        return (
          <motion.div className="relative">
            <motion.div
              className="w-4 h-4 rounded-full"
              style={{
                background: 'radial-gradient(circle, rgba(200,180,255,0.8) 0%, rgba(150,130,200,0.3) 60%, transparent 100%)',
                boxShadow: '0 0 15px rgba(184,169,201,0.5), 0 0 30px rgba(184,169,201,0.2)',
              }}
              animate={{
                scale: [1, 1.15, 1],
                opacity: [0.7, 1, 0.7],
              }}
              transition={{ duration: 3, repeat: Infinity }}
            />
            <motion.div
              className="absolute -top-1 -right-1 w-1.5 h-1.5 rounded-full bg-white/40"
              animate={{ opacity: [0.2, 0.6, 0.2] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
          </motion.div>
        );
      case 'spirit':
        return (
          <motion.div className="relative">
            <motion.div
              className="w-6 h-6 rounded-full"
              style={{
                background: 'radial-gradient(circle, rgba(220,200,255,0.9) 0%, rgba(180,160,230,0.4) 50%, transparent 100%)',
                boxShadow: '0 0 20px rgba(184,169,201,0.6), 0 0 40px rgba(184,169,201,0.2)',
              }}
              animate={{
                scale: [1, 1.1, 1],
              }}
              transition={{ duration: 4, repeat: Infinity }}
            />
            {/* Eyes */}
            <div className="absolute top-1.5 left-1 w-1 h-1 rounded-full bg-white/60" />
            <div className="absolute top-1.5 right-1 w-1 h-1 rounded-full bg-white/60" />
            {/* Tail particles */}
            {[0, 1, 2].map(i => (
              <motion.div
                key={i}
                className="absolute w-1 h-1 rounded-full bg-white/20"
                style={{ left: -3 - i * 4, top: 3 + i }}
                animate={{
                  opacity: [0.1, 0.3, 0.1],
                  x: [-2, 2, -2],
                }}
                transition={{ duration: 2, delay: i * 0.3, repeat: Infinity }}
              />
            ))}
          </motion.div>
        );
      case 'guardian':
        return (
          <motion.div className="relative">
            {/* Aurora trail */}
            <motion.div
              className="absolute -inset-4 rounded-full"
              style={{
                background: 'radial-gradient(ellipse, rgba(100,255,180,0.1) 0%, rgba(150,100,255,0.05) 50%, transparent 100%)',
              }}
              animate={{
                scale: [1, 1.3, 1],
                opacity: [0.3, 0.6, 0.3],
                rotate: [0, 180, 360],
              }}
              transition={{ duration: 8, repeat: Infinity }}
            />
            <motion.div
              className="w-7 h-7 rounded-full"
              style={{
                background: 'radial-gradient(circle, rgba(255,240,255,0.95) 0%, rgba(200,180,255,0.5) 50%, transparent 100%)',
                boxShadow: '0 0 25px rgba(200,180,255,0.7), 0 0 50px rgba(150,100,255,0.3), 0 0 80px rgba(100,255,180,0.1)',
              }}
              animate={{
                scale: [1, 1.08, 1],
              }}
              transition={{ duration: 5, repeat: Infinity }}
            />
            {/* Eyes */}
            <div className="absolute top-2 left-1.5 w-1 h-1 rounded-full bg-white/80" />
            <div className="absolute top-2 right-1.5 w-1 h-1 rounded-full bg-white/80" />
            {/* Trailing aurora particles */}
            {[0, 1, 2, 3, 4].map(i => (
              <motion.div
                key={i}
                className="absolute w-1 h-1 rounded-full"
                style={{
                  left: -4 - i * 5,
                  top: 3 + Math.sin(i) * 3,
                  background: i % 2 === 0 ? 'rgba(100,255,180,0.3)' : 'rgba(200,180,255,0.3)',
                }}
                animate={{
                  opacity: [0.1, 0.4, 0.1],
                  y: [-3, 3, -3],
                }}
                transition={{ duration: 2.5, delay: i * 0.2, repeat: Infinity }}
              />
            ))}
          </motion.div>
        );
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed z-20 cursor-pointer"
          style={{ left: `${position.x}%`, top: `${position.y}%` }}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.3 }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
          onClick={handleClick}
        >
          {renderCompanion()}

          {/* Message bubble */}
          <AnimatePresence>
            {message && (
              <motion.div
                className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 1, delay: 0.5 }}
              >
                <p className="text-[10px] sm:text-xs text-white/40 font-light">
                  {message}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
