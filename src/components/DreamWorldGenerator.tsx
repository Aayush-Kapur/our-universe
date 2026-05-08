'use client';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { dreamWorldTemplates, dreamWorldFallbackProse } from '@/lib/data';
import { getDailySeed, seededRandom, pickRandom, loadState } from '@/lib/engine';
import Modal from './ui/Modal';

interface DreamWorldGeneratorProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function DreamWorldGenerator({ isOpen, onClose }: DreamWorldGeneratorProps) {
  const [world, setWorld] = useState(dreamWorldTemplates[0]);
  const [prose, setProse] = useState('');
  const [floatingThoughts, setFloatingThoughts] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [entered, setEntered] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);

  const generateWorld = async (reroll = false) => {
    setEntered(false);
    setLoading(true);

    const state = loadState();
    const salt = reroll ? Date.now() : 0;
    const rng = seededRandom(getDailySeed() + state.visitCount + salt);
    const template = dreamWorldTemplates[Math.floor(rng() * dreamWorldTemplates.length)];
    setWorld(template);

    // Try AI generation
    try {
      const res = await fetch('/api/dream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          worldType: template.id,
          mood: state.favoriteMood || 'calm',
          timeOfDay: new Date().getHours() >= 21 || new Date().getHours() < 5 ? 'late-night' : 'evening',
        }),
      });
      const data = await res.json();

      if (data.fallback || !data.prose) {
        setProse(template.prose);
        setFloatingThoughts([]);
      } else {
        setProse(data.prose);
        setFloatingThoughts(data.floatingThoughts || []);
      }
    } catch {
      setProse(template.prose);
      setFloatingThoughts([]);
    }

    setLoading(false);
    setTimeout(() => setEntered(true), 300);
  };

  useEffect(() => {
    if (isOpen) generateWorld();
    return () => cancelAnimationFrame(animRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Particle system for the dream world
  useEffect(() => {
    if (!isOpen || !entered) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.offsetWidth * 2;
    canvas.height = canvas.offsetHeight * 2;
    ctx.scale(2, 2);

    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;

    interface DreamParticle {
      x: number; y: number; vx: number; vy: number;
      size: number; opacity: number; life: number;
    }

    const particles: DreamParticle[] = [];
    for (let i = 0; i < 25; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.3,
        vy: world.particle === 'snow' || world.particle === 'rain' || world.particle === 'petal'
          ? 0.3 + Math.random() * 0.5
          : (Math.random() - 0.5) * 0.2,
        size: 1 + Math.random() * 2,
        opacity: 0.1 + Math.random() * 0.3,
        life: Math.random() * Math.PI * 2,
      });
    }

    const render = (time: number) => {
      ctx.clearRect(0, 0, w, h);
      const t = time * 0.001;

      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life += 0.02;

        if (p.y > h + 5) { p.y = -5; p.x = Math.random() * w; }
        if (p.y < -5) { p.y = h + 5; p.x = Math.random() * w; }
        if (p.x > w + 5) p.x = -5;
        if (p.x < -5) p.x = w + 5;

        const flicker = Math.sin(p.life) * 0.15;
        const alpha = Math.max(0, p.opacity + flicker);

        if (world.particle === 'lantern') {
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 3);
          grad.addColorStop(0, `rgba(255, 170, 80, ${alpha})`);
          grad.addColorStop(1, 'transparent');
          ctx.fillStyle = grad;
          ctx.fillRect(p.x - p.size * 3, p.y - p.size * 3, p.size * 6, p.size * 6);
        } else if (world.particle === 'petal') {
          ctx.fillStyle = `rgba(255, 180, 200, ${alpha})`;
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, p.size, p.size * 0.6, t + p.life, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
          ctx.fill();
        }
      });

      animRef.current = requestAnimationFrame(render);
    };

    animRef.current = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animRef.current);
  }, [isOpen, entered, world]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="sm:max-w-2xl">
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="loading"
            className="flex flex-col items-center justify-center py-16"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="w-8 h-8 rounded-full border-2 border-white/10 border-t-white/40"
              animate={{ rotate: 360 }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
            />
            <p className="text-xs text-white/30 mt-4">drifting somewhere new...</p>
          </motion.div>
        ) : (
          <motion.div
            key={world.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
          >
            <div className="text-center mb-3">
              <p className="text-[10px] text-white/20 uppercase tracking-[0.3em] mb-1">dream world</p>
              <h2 className="text-xl font-serif text-white/90 text-glow">{world.name}</h2>
            </div>

            {/* Dream world viewport */}
            <div className="relative w-full h-48 sm:h-56 rounded-xl overflow-hidden mb-4">
              {/* Sky gradient */}
              <div
                className="absolute inset-0"
                style={{
                  background: `linear-gradient(180deg, ${world.sky[0]} 0%, ${world.sky[1]} 50%, ${world.sky[2]} 100%)`,
                }}
              />

              {/* Particle canvas */}
              <canvas
                ref={canvasRef}
                className="absolute inset-0 w-full h-full"
              />

              {/* Floating thoughts from AI */}
              {floatingThoughts.map((thought, i) => (
                <motion.p
                  key={i}
                  className="absolute text-[10px] text-white/15 font-serif italic"
                  style={{
                    left: `${15 + i * 25}%`,
                    top: `${20 + (i * 20) % 50}%`,
                  }}
                  animate={{
                    y: [0, 8],
                    opacity: [0.1, 0.2],
                  }}
                  transition={{
                    duration: 5 + i * 2,
                    repeat: Infinity,
                    repeatType: 'reverse' as const,
                    ease: 'easeInOut',
                    delay: i,
                  }}
                >
                  {thought}
                </motion.p>
              ))}

              {/* Stars in the sky */}
              {Array.from({ length: 15 }).map((_, i) => (
                <div
                  key={`dstar-${i}`}
                  className="absolute rounded-full bg-white"
                  style={{
                    left: `${(i * 17 + 7) % 92}%`,
                    top: `${(i * 11 + 3) % 35}%`,
                    width: '1px', height: '1px',
                    opacity: 0.15 + (i % 3) * 0.1,
                  }}
                />
              ))}
            </div>

            {/* Prose description */}
            <motion.div
              className="glass rounded-xl p-4 mb-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: entered ? 1 : 0, y: entered ? 0 : 10 }}
              transition={{ delay: 0.5, duration: 1 }}
            >
              <p className="text-sm text-white/55 font-serif italic leading-relaxed text-center">
                &ldquo;{prose}&rdquo;
              </p>
            </motion.div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-3">
              <motion.button
                onClick={() => generateWorld(true)}
                className="glass rounded-xl px-4 py-2 text-xs text-white/40 hover:text-white/70 transition-colors"
                whileTap={{ scale: 0.95 }}
              >
                ✦ take me somewhere else
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Modal>
  );
}
