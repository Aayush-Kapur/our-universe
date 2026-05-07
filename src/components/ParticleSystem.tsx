'use client';
import { useRef, useEffect } from 'react';
import { MoodType, moodConfig } from '@/lib/data';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  baseOpacity: number;
  fadePhase: number;
  fadeSpeed: number;
  layer: 'foreground' | 'midground' | 'background';
}

interface ParticleSystemProps {
  mood: MoodType;
}

export default function ParticleSystem({ mood }: ParticleSystemProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animRef = useRef<number>(0);
  const config = moodConfig[mood];

  // Initialize particles
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;

    const particles: Particle[] = [];
    // Keep count low — atmospheric, not busy
    const count = Math.min(60, Math.floor((w * h) / 25000));

    for (let i = 0; i < count; i++) {
      const rand = Math.random();
      let layer: Particle['layer'];
      let size: number;
      let baseOpacity: number;
      let speed: number;

      if (rand < 0.4) {
        // Background — large, very faint, slow
        layer = 'background';
        size = 1.5 + Math.random() * 3;
        baseOpacity = 0.03 + Math.random() * 0.04;
        speed = 0.05 + Math.random() * 0.1;
      } else if (rand < 0.75) {
        // Midground — medium, subtle
        layer = 'midground';
        size = 0.8 + Math.random() * 1.5;
        baseOpacity = 0.06 + Math.random() * 0.08;
        speed = 0.1 + Math.random() * 0.2;
      } else {
        // Foreground — small, slightly brighter, faster drift
        layer = 'foreground';
        size = 0.3 + Math.random() * 0.8;
        baseOpacity = 0.1 + Math.random() * 0.12;
        speed = 0.15 + Math.random() * 0.3;
      }

      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * speed,
        vy: -Math.random() * speed * 0.5 - 0.02, // gentle upward drift
        size,
        opacity: baseOpacity,
        baseOpacity,
        fadePhase: Math.random() * Math.PI * 2,
        fadeSpeed: 0.1 + Math.random() * 0.3,
        layer,
      });
    }
    particlesRef.current = particles;
  }, []);

  // Resize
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

  // Render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const color = config.particleColor;
    const speedMult = config.particleSpeed;

    // Parse hex to rgb
    const r = parseInt(color.slice(1, 3), 16);
    const g = parseInt(color.slice(3, 5), 16);
    const b = parseInt(color.slice(5, 7), 16);

    const render = (time: number) => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const t = time * 0.001;

      particlesRef.current.forEach((p) => {
        // Move with mood speed
        p.x += p.vx * speedMult;
        p.y += p.vy * speedMult;

        // Wrap
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        if (p.y < -10) p.y = h + 10;
        if (p.y > h + 10) p.y = -10;

        // Breathing opacity
        const fade = Math.sin(t * p.fadeSpeed + p.fadePhase);
        p.opacity = p.baseOpacity + fade * p.baseOpacity * 0.5;

        // Draw
        const finalOpacity = Math.max(0, Math.min(0.3, p.opacity));

        if (p.layer === 'background' && p.size > 2) {
          // Large background particles get soft gradient
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2);
          grad.addColorStop(0, `rgba(${r},${g},${b},${finalOpacity})`);
          grad.addColorStop(1, 'transparent');
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 2, 0, Math.PI * 2);
          ctx.fillStyle = grad;
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${r},${g},${b},${finalOpacity})`;
          ctx.fill();
        }
      });

      animRef.current = requestAnimationFrame(render);
    };

    animRef.current = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animRef.current);
  }, [config.particleColor, config.particleSpeed]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-[1] pointer-events-none"
    />
  );
}
