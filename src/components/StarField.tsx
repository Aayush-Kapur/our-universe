'use client';
import { useRef, useEffect, useCallback } from 'react';
import { MoodType, moodConfig, memories, easterEggMessages } from '@/lib/data';
import { pickRandom, shouldTrigger } from '@/lib/engine';

interface Star {
  x: number;
  y: number;
  baseSize: number;
  size: number;
  brightness: number;
  baseBrightness: number;
  twinkleSpeed: number;
  twinkleOffset: number;
  blur: number;
  drift: { x: number; y: number };
  type: 'tiny' | 'medium' | 'large' | 'bright';
  hue: number;
}

interface StarFieldProps {
  mood: MoodType;
  onStarClick: (content: { text: string; type: string }) => void;
}

export default function StarField({ mood, onStarClick }: StarFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<Star[]>([]);
  const mouseRef = useRef({ x: -1000, y: -1000 });
  const hoverStarRef = useRef<number>(-1);
  const animRef = useRef<number>(0);
  const config = moodConfig[mood];

  // Initialize stars with organic variety
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;

    const stars: Star[] = [];
    const count = Math.min(250, Math.floor((w * h) / 5000));

    for (let i = 0; i < count; i++) {
      const rand = Math.random();
      let type: Star['type'];
      let baseSize: number;
      let blur: number;

      if (rand < 0.55) {
        // Tiny distant stars — most common
        type = 'tiny';
        baseSize = 0.3 + Math.random() * 0.7;
        blur = 0;
      } else if (rand < 0.85) {
        // Medium sharp stars
        type = 'medium';
        baseSize = 0.8 + Math.random() * 1.2;
        blur = Math.random() * 0.3;
      } else if (rand < 0.97) {
        // Large soft glow stars
        type = 'large';
        baseSize = 1.5 + Math.random() * 1.5;
        blur = 0.5 + Math.random() * 1.0;
      } else {
        // Ultra-rare bright stars
        type = 'bright';
        baseSize = 2.0 + Math.random() * 1.5;
        blur = 1.0 + Math.random() * 1.5;
      }

      const baseBrightness = type === 'tiny' ? 0.15 + Math.random() * 0.3
        : type === 'medium' ? 0.3 + Math.random() * 0.4
        : type === 'large' ? 0.4 + Math.random() * 0.3
        : 0.6 + Math.random() * 0.3;

      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        baseSize,
        size: baseSize,
        brightness: baseBrightness,
        baseBrightness,
        twinkleSpeed: type === 'tiny' ? 0.3 + Math.random() * 0.8
          : type === 'bright' ? 0.1 + Math.random() * 0.3
          : 0.2 + Math.random() * 0.6,
        twinkleOffset: Math.random() * Math.PI * 2,
        blur,
        drift: {
          x: (Math.random() - 0.5) * 0.02,
          y: (Math.random() - 0.5) * 0.015,
        },
        type,
        hue: 220 + Math.random() * 40, // blue-lavender range
      });
    }
    starsRef.current = stars;
  }, []);

  // Handle resize
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const glowMultiplier = config.starGlow;
    const speedMultiplier = config.particleSpeed;

    const render = (time: number) => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;
      let closestIdx = -1;
      let closestDist = 40;

      starsRef.current.forEach((star, i) => {
        const t = time * 0.001;

        // Micro-drift — stars slowly wander
        star.x += star.drift.x * speedMultiplier;
        star.y += star.drift.y * speedMultiplier;

        // Wrap around edges
        if (star.x < -5) star.x = w + 5;
        if (star.x > w + 5) star.x = -5;
        if (star.y < -5) star.y = h + 5;
        if (star.y > h + 5) star.y = -5;

        // Organic twinkle — each star has its own rhythm
        const twinkle = Math.sin(t * star.twinkleSpeed + star.twinkleOffset);
        const twinkle2 = Math.sin(t * star.twinkleSpeed * 0.7 + star.twinkleOffset * 1.3);
        const combined = (twinkle * 0.6 + twinkle2 * 0.4);

        star.brightness = star.baseBrightness + combined * star.baseBrightness * 0.4;
        star.size = star.baseSize + combined * star.baseSize * 0.15;

        // Brightness scaled by mood glow
        const b = Math.max(0, Math.min(1, star.brightness * glowMultiplier));

        // Mouse proximity glow
        const dx = star.x - mx;
        const dy = star.y - my;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const hoverBoost = dist < 80 ? (1 - dist / 80) * 0.5 : 0;

        if (dist < closestDist) {
          closestDist = dist;
          closestIdx = i;
        }

        const finalBrightness = Math.min(1, b + hoverBoost);
        const finalSize = star.size + hoverBoost * 3;

        // Draw glow halo for large/bright stars
        if ((star.type === 'large' || star.type === 'bright') && finalBrightness > 0.3) {
          const glowRadius = finalSize * 4;
          const gradient = ctx.createRadialGradient(star.x, star.y, 0, star.x, star.y, glowRadius);
          gradient.addColorStop(0, `hsla(${star.hue}, 30%, 90%, ${finalBrightness * 0.12})`);
          gradient.addColorStop(0.5, `hsla(${star.hue}, 25%, 85%, ${finalBrightness * 0.04})`);
          gradient.addColorStop(1, 'transparent');
          ctx.beginPath();
          ctx.arc(star.x, star.y, glowRadius, 0, Math.PI * 2);
          ctx.fillStyle = gradient;
          ctx.fill();
        }

        // Draw star core
        ctx.beginPath();
        ctx.arc(star.x, star.y, Math.max(0.2, finalSize), 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${star.hue}, 20%, 95%, ${finalBrightness})`;
        ctx.fill();

        // Soft blur ring for medium+ stars with blur
        if (star.blur > 0.3 && finalBrightness > 0.2) {
          ctx.beginPath();
          ctx.arc(star.x, star.y, finalSize + star.blur * 2, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${star.hue}, 25%, 90%, ${finalBrightness * 0.15})`;
          ctx.fill();
        }
      });

      hoverStarRef.current = closestIdx;
      animRef.current = requestAnimationFrame(render);
    };

    animRef.current = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animRef.current);
  }, [config.starGlow, config.particleSpeed]);

  // Mouse tracking
  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    const handleTouch = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        mouseRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('touchmove', handleTouch);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('touchmove', handleTouch);
    };
  }, []);

  // Click handler
  const handleClick = useCallback(() => {
    const idx = hoverStarRef.current;
    if (idx < 0) return;

    const star = starsRef.current[idx];
    if (!star) return;

    // Easter egg for rare bright stars
    if (star.type === 'bright' || shouldTrigger(0.08)) {
      onStarClick({
        text: pickRandom(easterEggMessages),
        type: 'easter-egg',
      });
    } else {
      const mem = pickRandom(memories);
      onStarClick({ text: mem.text, type: mem.type });
    }
  }, [onStarClick]);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="fixed inset-0 z-[1] cursor-default"
        onClick={handleClick}
      />
      {/* Star hint - appears near hovered stars */}
      {hoverStarRef.current >= 0 && (
        <div
          className="fixed z-[5] pointer-events-none text-[10px] text-white/25 font-light"
          style={{
            left: mouseRef.current.x + 15,
            top: mouseRef.current.y - 5,
            opacity: 0.5,
          }}
        >
          ✦ click me
        </div>
      )}
    </>
  );
}
