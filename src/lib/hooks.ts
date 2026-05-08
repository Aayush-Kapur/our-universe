'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { MoodType } from './data';
import { getTimeOfDay, TimeOfDay } from './engine';

export function useMood() {
  const [mood, setMood] = useState<MoodType>('calm');
  return { mood, setMood };
}

export function useTimeOfDay() {
  const [time, setTime] = useState<TimeOfDay>('night');
  useEffect(() => {
    setTime(getTimeOfDay());
    const interval = setInterval(() => setTime(getTimeOfDay()), 60000);
    return () => clearInterval(interval);
  }, []);
  return time;
}

export function useRandomInterval(callback: () => void, minMs: number, maxMs: number) {
  const cbRef = useRef(callback);
  cbRef.current = callback;

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    const schedule = () => {
      const delay = minMs + Math.random() * (maxMs - minMs);
      timeout = setTimeout(() => {
        cbRef.current();
        schedule();
      }, delay);
    };
    schedule();
    return () => clearTimeout(timeout);
  }, [minMs, maxMs]);
}

export function useMousePosition() {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const handler = (e: MouseEvent) => setPos({ x: e.clientX, y: e.clientY });
    window.addEventListener('mousemove', handler);
    return () => window.removeEventListener('mousemove', handler);
  }, []);
  return pos;
}

export function useWindowSize() {
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const update = () => setSize({ width: window.innerWidth, height: window.innerHeight });
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return size;
}

export function useHasMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);
  return isMobile;
}

export function useDevicePixelRatio() {
  const [dpr, setDpr] = useState(1);
  useEffect(() => {
    setDpr(Math.min(window.devicePixelRatio || 1, 2));
  }, []);
  return dpr;
}
