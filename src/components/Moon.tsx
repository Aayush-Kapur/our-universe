'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MoodType, moodConfig, moonMessages } from '@/lib/data';
import { pickRandom } from '@/lib/engine';

interface MoonProps {
  mood: MoodType;
}

export default function Moon({ mood }: MoonProps) {
  const [showSecret, setShowSecret] = useState(false);
  const [secretMsg, setSecretMsg] = useState('');
  const [clickCount, setClickCount] = useState(0);
  const config = moodConfig[mood];

  const handleClick = () => {
    const newCount = clickCount + 1;
    setClickCount(newCount);
    if (newCount === 5) {
      setSecretMsg("J + G — I wrote it in moonlight. 🌙");
    } else if (newCount === 10) {
      setSecretMsg("I love you endlessly, Gudiya. The moon knows. ✨");
    } else {
      setSecretMsg(pickRandom(moonMessages));
    }
    setShowSecret(true);
    setTimeout(() => setShowSecret(false), 4500);
  };

  const moonSize = mood === 'happy' ? 85 : mood === 'rainy-night' ? 50 : 70;
  const moonOpacity = mood === 'rainy-night' ? 0.25 : mood === 'sleepy' ? 0.45 : 0.65;
  const bloomIntensity = mood === 'happy' ? 1.5 : mood === 'sleepy' ? 0.5 : 1;

  return (
    <>
      <motion.div
        className="fixed top-[8%] right-[10%] z-[2] cursor-pointer"
        onClick={handleClick}
        whileHover={{ scale: 1.03 }}
        transition={{ type: 'spring', stiffness: 100, damping: 20 }}
      >
        {/* Atmospheric haze — outermost layer */}
        <motion.div
          className="absolute rounded-full"
          style={{
            width: moonSize * 6,
            height: moonSize * 6,
            top: -moonSize * 2.5,
            left: -moonSize * 2.5,
            background: `radial-gradient(circle, ${config.particleColor}04 0%, ${config.particleColor}02 40%, transparent 70%)`,
          }}
          animate={{
            scale: [1, 1.08, 1],
            opacity: [0.6, 0.8, 0.6],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />

        {/* Bloom halo — breathing outer glow */}
        <motion.div
          className="absolute rounded-full"
          style={{
            width: moonSize * 3.5,
            height: moonSize * 3.5,
            top: -moonSize * 1.25,
            left: -moonSize * 1.25,
            background: `radial-gradient(circle, rgba(245,240,255,${0.04 * bloomIntensity}) 0%, rgba(184,169,201,${0.02 * bloomIntensity}) 50%, transparent 70%)`,
          }}
          animate={{
            scale: [1, 1.05, 0.97, 1],
            opacity: [0.7, 1, 0.8, 0.7],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />

        {/* Inner bloom — soft diffusion */}
        <motion.div
          className="absolute rounded-full"
          style={{
            width: moonSize * 2,
            height: moonSize * 2,
            top: -moonSize / 2,
            left: -moonSize / 2,
            background: `radial-gradient(circle, rgba(245,240,255,${0.1 * bloomIntensity}) 0%, rgba(184,169,201,${0.04 * bloomIntensity}) 60%, transparent 85%)`,
          }}
          animate={{
            scale: [1, 1.03, 1],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 1,
          }}
        />

        {/* Moon body */}
        <motion.div
          className="rounded-full relative"
          style={{
            width: moonSize,
            height: moonSize,
            background: `radial-gradient(circle at 35% 35%, rgba(255,250,255,${moonOpacity + 0.2}) 0%, rgba(212,200,232,${moonOpacity}) 50%, rgba(184,169,201,${moonOpacity * 0.7}) 100%)`,
            boxShadow: `
              0 0 ${moonSize * 0.4}px rgba(245, 240, 255, ${moonOpacity * 0.4 * bloomIntensity}),
              0 0 ${moonSize * 0.8}px rgba(245, 240, 255, ${moonOpacity * 0.2 * bloomIntensity}),
              0 0 ${moonSize * 1.5}px rgba(184, 169, 201, ${moonOpacity * 0.1 * bloomIntensity})
            `,
          }}
          animate={{
            boxShadow: [
              `0 0 ${moonSize * 0.4}px rgba(245, 240, 255, ${moonOpacity * 0.4 * bloomIntensity}), 0 0 ${moonSize * 0.8}px rgba(245, 240, 255, ${moonOpacity * 0.2 * bloomIntensity}), 0 0 ${moonSize * 1.5}px rgba(184, 169, 201, ${moonOpacity * 0.1 * bloomIntensity})`,
              `0 0 ${moonSize * 0.5}px rgba(245, 240, 255, ${moonOpacity * 0.5 * bloomIntensity}), 0 0 ${moonSize * 1.0}px rgba(245, 240, 255, ${moonOpacity * 0.25 * bloomIntensity}), 0 0 ${moonSize * 2.0}px rgba(184, 169, 201, ${moonOpacity * 0.12 * bloomIntensity})`,
              `0 0 ${moonSize * 0.4}px rgba(245, 240, 255, ${moonOpacity * 0.4 * bloomIntensity}), 0 0 ${moonSize * 0.8}px rgba(245, 240, 255, ${moonOpacity * 0.2 * bloomIntensity}), 0 0 ${moonSize * 1.5}px rgba(184, 169, 201, ${moonOpacity * 0.1 * bloomIntensity})`,
            ],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          {/* Surface craters */}
          <div className="absolute w-3 h-3 rounded-full top-[20%] left-[30%]" style={{ background: `rgba(255,255,255,${moonOpacity * 0.12})` }} />
          <div className="absolute w-5 h-5 rounded-full top-[50%] left-[55%]" style={{ background: `rgba(255,255,255,${moonOpacity * 0.06})` }} />
          <div className="absolute w-2 h-2 rounded-full top-[65%] left-[25%]" style={{ background: `rgba(255,255,255,${moonOpacity * 0.1})` }} />
          <div className="absolute w-1.5 h-1.5 rounded-full top-[35%] left-[60%]" style={{ background: `rgba(255,255,255,${moonOpacity * 0.08})` }} />
        </motion.div>
      </motion.div>

      {/* Moon message */}
      <AnimatePresence>
        {showSecret && (
          <motion.div
            className="fixed top-[22%] right-[5%] z-30 max-w-xs text-right"
            initial={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
            transition={{ duration: 0.8 }}
          >
            <p className="text-sm text-white/50 font-light italic font-serif">{secretMsg}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
