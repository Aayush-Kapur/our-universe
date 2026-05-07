'use client';
import { MoodType } from '@/lib/data';
import { useMemo } from 'react';

interface RainOverlayProps {
  mood: MoodType;
}

export default function RainOverlay({ mood }: RainOverlayProps) {
  const isRainy = mood === 'rainy-night' || mood === 'sleepy';
  const intensity = mood === 'rainy-night' ? 80 : 30;

  const drops = useMemo(() => {
    return Array.from({ length: intensity }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      height: 10 + Math.random() * 20,
      duration: 0.6 + Math.random() * 0.8,
      delay: Math.random() * 3,
      opacity: 0.1 + Math.random() * 0.3,
    }));
  }, [intensity]);

  if (!isRainy) return null;

  return (
    <div className="fixed inset-0 z-[2] pointer-events-none overflow-hidden">
      {drops.map((drop) => (
        <div
          key={drop.id}
          className="raindrop"
          style={{
            left: `${drop.left}%`,
            height: `${drop.height}px`,
            animationDuration: `${drop.duration}s`,
            animationDelay: `${drop.delay}s`,
            opacity: drop.opacity,
          }}
        />
      ))}
    </div>
  );
}
