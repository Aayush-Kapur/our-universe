'use client';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { nightlyEventConfig } from '@/lib/data';
import { getNightlyEvent, NightlyEvent, getDailySeed, seededRandom } from '@/lib/engine';

export default function UniverseEvents() {
  const [event, setEvent] = useState<NightlyEvent>('clear-night');
  const [showLabel, setShowLabel] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);

  useEffect(() => {
    const ev = getNightlyEvent();
    setEvent(ev);
    if (ev !== 'clear-night') {
      setTimeout(() => setShowLabel(true), 8000);
      setTimeout(() => setShowLabel(false), 16000);
    }
  }, []);

  // Canvas-based effects for performance
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Generate event-specific particles
    const seed = getDailySeed();
    const rng = seededRandom(seed + 1);

    interface EventParticle {
      x: number; y: number; vx: number; vy: number;
      size: number; opacity: number; hue: number;
      phase: number; speed: number;
    }
    const particles: EventParticle[] = [];

    if (event === 'snowfall') {
      for (let i = 0; i < 60; i++) {
        particles.push({
          x: rng() * w, y: rng() * h,
          vx: (rng() - 0.5) * 0.3, vy: 0.3 + rng() * 0.5,
          size: 1 + rng() * 2.5, opacity: 0.2 + rng() * 0.4,
          hue: 210, phase: rng() * Math.PI * 2, speed: 0.5 + rng(),
        });
      }
    } else if (event === 'lantern-night') {
      for (let i = 0; i < 12; i++) {
        particles.push({
          x: rng() * w, y: h + rng() * 100,
          vx: (rng() - 0.5) * 0.15, vy: -(0.2 + rng() * 0.3),
          size: 4 + rng() * 6, opacity: 0.3 + rng() * 0.4,
          hue: 30 + rng() * 20, phase: rng() * Math.PI * 2, speed: 0.3 + rng() * 0.3,
        });
      }
    } else if (event === 'cosmic-storm') {
      for (let i = 0; i < 30; i++) {
        particles.push({
          x: rng() * w, y: rng() * h,
          vx: (rng() - 0.5) * 2, vy: (rng() - 0.5) * 1.5,
          size: 0.5 + rng() * 1.5, opacity: 0.1 + rng() * 0.3,
          hue: 260 + rng() * 40, phase: rng() * Math.PI * 2, speed: 1 + rng() * 2,
        });
      }
    } else if (event === 'piano-evening') {
      for (let i = 0; i < 20; i++) {
        particles.push({
          x: rng() * w, y: h * 0.5 + rng() * h * 0.5,
          vx: (rng() - 0.5) * 0.1, vy: -(0.1 + rng() * 0.15),
          size: 2 + rng() * 3, opacity: 0.08 + rng() * 0.15,
          hue: 270 + rng() * 30, phase: rng() * Math.PI * 2, speed: 0.2 + rng() * 0.3,
        });
      }
    }

    let lastFlash = 0;
    let flashOpacity = 0;

    // Comet state
    let cometActive = false;
    let cometX = -100;
    let cometY = 0;
    let cometTimer = 0;

    // Aurora state for northern-lights
    let auroraPhase = 0;

    const render = (time: number) => {
      const cw = canvas.width;
      const ch = canvas.height;
      ctx.clearRect(0, 0, cw, ch);

      const t = time * 0.001;

      // Event-specific rendering
      if (event === 'snowfall' || event === 'lantern-night' || event === 'cosmic-storm' || event === 'piano-evening') {
        particles.forEach(p => {
          p.x += p.vx;
          p.y += p.vy;

          // Wrap
          if (event === 'snowfall') {
            if (p.y > ch + 5) { p.y = -5; p.x = rng() * cw; }
            if (p.x < -5) p.x = cw + 5;
            if (p.x > cw + 5) p.x = -5;
            // Gentle sway
            p.x += Math.sin(t * p.speed + p.phase) * 0.3;
          }
          if (event === 'lantern-night') {
            if (p.y < -20) { p.y = ch + 20; p.x = rng() * cw; }
            p.x += Math.sin(t * 0.3 + p.phase) * 0.2;
          }
          if (event === 'cosmic-storm') {
            if (p.x < -5 || p.x > cw + 5) p.x = rng() * cw;
            if (p.y < -5 || p.y > ch + 5) p.y = rng() * ch;
          }
          if (event === 'piano-evening') {
            if (p.y < -10) { p.y = ch; p.x = rng() * cw; }
            p.opacity = 0.08 + Math.sin(t * p.speed + p.phase) * 0.06;
          }

          // Draw
          if (event === 'lantern-night') {
            // Warm lantern glow
            const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 3);
            grad.addColorStop(0, `hsla(${p.hue}, 80%, 70%, ${p.opacity})`);
            grad.addColorStop(0.5, `hsla(${p.hue}, 70%, 50%, ${p.opacity * 0.3})`);
            grad.addColorStop(1, 'transparent');
            ctx.fillStyle = grad;
            ctx.fillRect(p.x - p.size * 3, p.y - p.size * 3, p.size * 6, p.size * 6);
            // Inner lantern body
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 0.6, 0, Math.PI * 2);
            ctx.fillStyle = `hsla(${p.hue}, 90%, 80%, ${p.opacity * 0.8})`;
            ctx.fill();
          } else if (event === 'piano-evening') {
            // Soft note particles
            const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2);
            grad.addColorStop(0, `hsla(${p.hue}, 40%, 80%, ${p.opacity})`);
            grad.addColorStop(1, 'transparent');
            ctx.fillStyle = grad;
            ctx.fillRect(p.x - p.size * 2, p.y - p.size * 2, p.size * 4, p.size * 4);
          } else {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = `hsla(${p.hue}, 60%, 90%, ${p.opacity})`;
            ctx.fill();
          }
        });
      }

      // Comet rendering
      if (event === 'comet-night') {
        cometTimer += 0.016;
        if (!cometActive && cometTimer > 20) {
          cometActive = true;
          cometX = -50;
          cometY = ch * 0.15 + rng() * ch * 0.2;
          cometTimer = 0;
        }
        if (cometActive) {
          cometX += 4;
          cometY += 1;
          // Comet head
          const cg = ctx.createRadialGradient(cometX, cometY, 0, cometX, cometY, 8);
          cg.addColorStop(0, 'rgba(200,220,255,0.9)');
          cg.addColorStop(0.5, 'rgba(150,180,255,0.3)');
          cg.addColorStop(1, 'transparent');
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.arc(cometX, cometY, 8, 0, Math.PI * 2);
          ctx.fill();
          // Tail
          const tailGrad = ctx.createLinearGradient(cometX, cometY, cometX - 120, cometY - 30);
          tailGrad.addColorStop(0, 'rgba(150,180,255,0.4)');
          tailGrad.addColorStop(1, 'transparent');
          ctx.strokeStyle = tailGrad;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cometX, cometY);
          ctx.lineTo(cometX - 120, cometY - 30);
          ctx.stroke();
          if (cometX > cw + 200) cometActive = false;
        }
      }

      // Cosmic storm flashes
      if (event === 'cosmic-storm') {
        if (time - lastFlash > 8000 + rng() * 12000) {
          flashOpacity = 0.06;
          lastFlash = time;
        }
        if (flashOpacity > 0) {
          ctx.fillStyle = `rgba(150, 100, 255, ${flashOpacity})`;
          ctx.fillRect(0, 0, cw, ch);
          flashOpacity *= 0.92;
        }
      }

      // Northern lights aurora
      if (event === 'northern-lights') {
        auroraPhase += 0.003;
        for (let i = 0; i < 3; i++) {
          const yBase = ch * 0.08 + i * ch * 0.06;
          ctx.beginPath();
          ctx.moveTo(0, yBase);
          for (let x = 0; x <= cw; x += 4) {
            const wave = Math.sin(x * 0.003 + auroraPhase + i * 1.5) * 25;
            const wave2 = Math.sin(x * 0.007 + auroraPhase * 0.7 + i * 2) * 15;
            ctx.lineTo(x, yBase + wave + wave2);
          }
          ctx.lineTo(cw, yBase + 60);
          ctx.lineTo(0, yBase + 60);
          ctx.closePath();
          const aGrad = ctx.createLinearGradient(0, yBase - 20, 0, yBase + 60);
          const hue = 120 + i * 40 + Math.sin(auroraPhase + i) * 20;
          aGrad.addColorStop(0, `hsla(${hue}, 60%, 60%, 0.08)`);
          aGrad.addColorStop(0.5, `hsla(${hue + 20}, 50%, 50%, 0.04)`);
          aGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = aGrad;
          ctx.fill();
        }
      }

      // VHS nostalgia warm overlay
      if (event === 'vhs-nostalgia') {
        ctx.fillStyle = `rgba(255, 150, 100, ${0.015 + Math.sin(t * 0.5) * 0.005})`;
        ctx.fillRect(0, 0, cw, ch);
        // Occasional scan line
        const scanY = (t * 50) % ch;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.015)';
        ctx.fillRect(0, scanY, cw, 2);
      }

      // Moon whisper — subtle pulsing ring around where moon would be
      if (event === 'moon-whisper') {
        const mx = cw * 0.82;
        const my = ch * 0.12;
        const pulseR = 50 + Math.sin(t * 0.5) * 15;
        const mg = ctx.createRadialGradient(mx, my, pulseR * 0.3, mx, my, pulseR);
        mg.addColorStop(0, 'transparent');
        mg.addColorStop(0.7, `rgba(255, 238, 220, ${0.03 + Math.sin(t * 0.3) * 0.02})`);
        mg.addColorStop(1, 'transparent');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(mx, my, pulseR, 0, Math.PI * 2);
        ctx.fill();
      }

      animRef.current = requestAnimationFrame(render);
    };

    animRef.current = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', handleResize);
    };
  }, [event]);

  const config = nightlyEventConfig[event];

  return (
    <>
      <canvas
        ref={canvasRef}
        className="fixed inset-0 z-[2] pointer-events-none"
      />

      {/* Event label — subtle fade in/out */}
      <AnimatePresence>
        {showLabel && event !== 'clear-night' && (
          <motion.div
            className="fixed top-16 sm:top-20 left-1/2 -translate-x-1/2 z-20"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 2 }}
          >
            <p className="text-[10px] sm:text-xs text-white/25 font-light tracking-[0.3em] uppercase">
              {config?.emoji} tonight: {config?.label} {config?.emoji}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
