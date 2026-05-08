'use client';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Howl } from 'howler';
import { dreamTrainScenes } from '@/lib/data';
import { getDailySeed, seededRandom } from '@/lib/engine';
import Modal from './ui/Modal';

interface DreamTrainProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function DreamTrain({ isOpen, onClose }: DreamTrainProps) {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [moving, setMoving] = useState(true);
  const trainAudio = useRef<Howl | null>(null);

  // Initialize audio
  useEffect(() => {
    trainAudio.current = new Howl({
      src: ['https://cdn.pixabay.com/download/audio/2022/01/18/audio_145326fc99.mp3?filename=train-inside-110036.mp3'],
      loop: true,
      volume: 0,
    });

    return () => {
      if (trainAudio.current) {
        trainAudio.current.unload();
      }
    };
  }, []);

  // Handle audio playback
  useEffect(() => {
    const sound = trainAudio.current;
    if (!sound) return;

    if (isOpen && moving) {
      if (!sound.playing()) {
        sound.play();
      }
      sound.fade(0, 0.4, 1000);
    } else {
      sound.fade(sound.volume(), 0, 1000);
      setTimeout(() => {
        if (!moving || !isOpen) sound.pause();
      }, 1000);
    }
  }, [isOpen, moving]);

  useEffect(() => {
    if (isOpen) {
      const rng = seededRandom(getDailySeed() + 77);
      setSceneIndex(Math.floor(rng() * dreamTrainScenes.length));
      setMoving(true);
    }
  }, [isOpen]);

  const scene = dreamTrainScenes[sceneIndex];
  const nextScene = () => setSceneIndex((sceneIndex + 1) % dreamTrainScenes.length);

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="text-center mb-4">
        <h2 className="text-xl font-serif text-white/90 text-glow">🚂 The Dream Train</h2>
        <p className="text-xs text-white/30">traveling through your dreams</p>
      </div>

      {/* Train window */}
      <div
        className="relative w-full h-48 sm:h-56 rounded-xl overflow-hidden mb-4"
        style={{
          background: `linear-gradient(180deg, ${scene.color}15 0%, ${scene.color}08 50%, #05051005 100%)`,
          border: '2px solid rgba(255,255,255,0.08)',
        }}
      >
        {/* Moving landscape particles */}
        {moving && Array.from({ length: 20 }).map((_, i) => (
          <motion.div
            key={`land-${i}`}
            className="absolute rounded-full"
            style={{
              width: 2 + (i % 3) * 2,
              height: 2 + (i % 3) * 2,
              background: `${scene.color}${40 + (i % 3) * 15}`,
              top: `${30 + (i * 11) % 60}%`,
            }}
            animate={{
              x: [window?.innerWidth || 400, -20],
            }}
            transition={{
              duration: 3 + (i % 4) * 2,
              delay: i * 0.4,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        ))}

        {/* Horizon line */}
        <div
          className="absolute left-0 right-0 h-px"
          style={{ top: '55%', background: `${scene.color}20` }}
        />

        {/* Window frame details */}
        <div className="absolute inset-0 border-4 border-white/5 rounded-xl pointer-events-none" />
        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/5" />

        {/* Train vibration */}
        <motion.div
          className="absolute bottom-3 left-3 right-3"
          animate={moving ? { y: [-0.5, 0.5, -0.5] } : {}}
          transition={moving ? { duration: 0.4, repeat: Infinity } : {}}
        >
          <p className="text-[9px] text-white/20 font-mono">
            {moving ? '▶ MOVING' : '■ STOPPED'} · CAR 01 · TRACK ∞
          </p>
        </motion.div>
      </div>

      {/* Scene description */}
      <AnimatePresence mode="wait">
        <motion.div
          key={sceneIndex}
          className="glass rounded-xl p-4 mb-4 text-center"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.5 }}
        >
          <p className="text-xs text-white/25 uppercase tracking-widest mb-2">passing through...</p>
          <p className="text-sm text-white/60 font-serif italic">{scene.scene}</p>
        </motion.div>
      </AnimatePresence>

      {/* Controls */}
      <div className="flex items-center justify-center gap-4">
        <button
          onClick={() => setMoving(!moving)}
          className="text-xs text-white/30 hover:text-white/60 transition-colors py-1.5 px-3"
        >
          {moving ? '⏸ pause' : '▶ resume'}
        </button>
        <button
          onClick={nextScene}
          className="text-xs text-white/30 hover:text-white/60 transition-colors py-1.5 px-3"
        >
          🚂 next stop
        </button>
      </div>
    </Modal>
  );
}
