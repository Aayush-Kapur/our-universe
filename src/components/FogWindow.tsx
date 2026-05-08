'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { fogWindowMessages } from '@/lib/data';
import { pickRandom } from '@/lib/engine';
import Modal from './ui/Modal';

interface FogWindowProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function FogWindow({ isOpen, onClose }: FogWindowProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fogRef = useRef<HTMLCanvasElement>(null);
  const isDrawing = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });
  const [preMessage, setPreMessage] = useState('');
  const fadeTimers = useRef<Set<NodeJS.Timeout>>(new Set());

  useEffect(() => {
    if (isOpen) {
      setPreMessage(pickRandom(fogWindowMessages));
    }
    return () => {
      fadeTimers.current.forEach(clearTimeout);
      fadeTimers.current.clear();
    };
  }, [isOpen]);

  // Initialize fog canvas
  useEffect(() => {
    if (!isOpen) return;
    const fog = fogRef.current;
    if (!fog) return;
    const ctx = fog.getContext('2d');
    if (!ctx) return;

    const rect = fog.parentElement?.getBoundingClientRect();
    if (!rect) return;
    fog.width = rect.width * 2;
    fog.height = rect.height * 2;
    ctx.scale(2, 2);

    // Fill with fog
    ctx.fillStyle = 'rgba(180, 200, 220, 0.35)';
    ctx.fillRect(0, 0, rect.width, rect.height);

    // Initial wait before starting condensation drops
    setTimeout(() => {
      // Just waiting
    }, 3000);

    // Condensation droplets
    const dropInterval = setInterval(() => {
      const x = Math.random() * rect.width;
      const y = Math.random() * rect.height;
      ctx.globalCompositeOperation = 'source-over';
      ctx.beginPath();
      ctx.arc(x, y, 0.5 + Math.random(), 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(180, 200, 220, 0.08)';
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }, 500);

    return () => clearInterval(dropInterval);
  }, [isOpen, preMessage]);

  const getPos = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    const fog = fogRef.current;
    if (!fog) return { x: 0, y: 0 };
    const rect = fog.getBoundingClientRect();
    if ('touches' in e) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      };
    }
    return {
      x: (e as React.MouseEvent).clientX - rect.left,
      y: (e as React.MouseEvent).clientY - rect.top,
    };
  }, []);

  const startDraw = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    isDrawing.current = true;
    lastPos.current = getPos(e);
  }, [getPos]);

  const draw = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing.current) return;
    const fog = fogRef.current;
    if (!fog) return;
    const ctx = fog.getContext('2d');
    if (!ctx) return;

    const pos = getPos(e);
    
    // Erase fog where finger/mouse moves
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = 30;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.beginPath();
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();

    // Outer glow of clear area
    ctx.lineWidth = 50;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)';
    ctx.beginPath();
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();

    ctx.globalCompositeOperation = 'source-over';
    lastPos.current = pos;

    // Auto re-fog after 10 seconds
    const timer = setTimeout(() => {
      if (!fog) return;
      const fctx = fog.getContext('2d');
      if (!fctx) return;
      fctx.fillStyle = 'rgba(180, 200, 220, 0.005)';
      for (let i = 0; i < 50; i++) {
        setTimeout(() => {
          fctx.fillRect(pos.x - 30, pos.y - 30, 60, 60);
        }, i * 200);
      }
    }, 10000);
    fadeTimers.current.add(timer);
  }, [getPos]);

  const stopDraw = useCallback(() => {
    isDrawing.current = false;
  }, []);

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="sm:max-w-lg">
      <div className="text-center mb-3">
        <h2 className="text-xl font-serif text-white/90 text-glow">🌫️ Fog Window</h2>
        <p className="text-xs text-white/30">draw with your finger · the fog remembers</p>
      </div>

      {/* Window scene */}
      <div
        className="relative w-full h-64 sm:h-72 rounded-xl overflow-hidden mb-3 cursor-crosshair touch-none"
        style={{
          background: 'linear-gradient(180deg, #0a1520 0%, #152030 40%, #1a2540 80%, #0d1828 100%)',
          border: '2px solid rgba(255,255,255,0.06)',
        }}
      >
        {/* Rain on window */}
        {Array.from({ length: 10 }).map((_, i) => (
          <motion.div
            key={`wrain-${i}`}
            className="absolute w-px bg-gradient-to-b from-transparent via-white/10 to-transparent"
            style={{
              left: `${5 + (i * 11) % 90}%`,
              height: `${8 + (i % 4) * 4}px`,
            }}
            animate={{
              y: [-10, 300],
              opacity: [0, 0.3, 0],
            }}
            transition={{
              duration: 2 + (i % 3),
              delay: i * 0.4,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        ))}

        {/* Distant blurred lights */}
        {Array.from({ length: 6 }).map((_, i) => (
          <motion.div
            key={`light-${i}`}
            className="absolute rounded-full"
            style={{
              left: `${10 + i * 16}%`,
              top: `${55 + (i % 3) * 10}%`,
              width: `${6 + (i % 3) * 4}px`,
              height: `${6 + (i % 3) * 4}px`,
              background: `radial-gradient(circle, ${i % 2 === 0 ? 'rgba(255,200,100,0.15)' : 'rgba(200,220,255,0.1)'} 0%, transparent 70%)`,
              filter: 'blur(3px)',
            }}
            animate={{ opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 3 + i, repeat: Infinity }}
          />
        ))}

        {/* Hidden message revealed by erasing fog */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
          <motion.p
            className="text-2xl sm:text-3xl font-serif italic text-white/40 text-glow-strong"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2, duration: 3 }}
          >
            {preMessage}
          </motion.p>
        </div>

        {/* Fog overlay canvas */}
        <canvas
          ref={fogRef}
          className="absolute inset-0 w-full h-full"
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={stopDraw}
          onMouseLeave={stopDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={stopDraw}
        />

        {/* Window frame */}
        <div className="absolute inset-0 pointer-events-none border-4 border-white/3 rounded-xl z-10" />
        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/3 pointer-events-none z-10" />
        <div className="absolute top-1/2 left-0 right-0 h-px bg-white/3 pointer-events-none z-10" />
      </div>

      <p className="text-[10px] text-white/15 text-center">
        draw on the fog · messages will slowly appear · the window remembers
      </p>
    </Modal>
  );
}
