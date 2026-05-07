'use client';
import { useMousePosition } from '@/lib/hooks';

export default function CursorGlow() {
  const { x, y } = useMousePosition();

  if (typeof window === 'undefined') return null;

  // Only show on non-touch devices
  const isTouchDevice = typeof window !== 'undefined' && 'ontouchstart' in window;
  if (isTouchDevice) return null;

  return (
    <div
      className="cursor-glow"
      style={{
        left: x,
        top: y,
      }}
    />
  );
}
