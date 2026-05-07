// ============================================
// OUR UNIVERSE — Core Engine + Emotional Presence
// ============================================

import { MoodType } from './data';

// === Randomization ===
export function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function getDailySeed(): number {
  const now = new Date();
  return now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
}

export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'night' | 'late-night';

export function getTimeOfDay(): TimeOfDay {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 21) return 'evening';
  if (hour >= 21 || hour < 2) return 'night';
  return 'late-night';
}

export function isAfterMidnight(): boolean {
  const hour = new Date().getHours();
  return hour >= 0 && hour < 5;
}

export function getTimeColors(time: TimeOfDay): { bg1: string; bg2: string; bg3: string; tint: string } {
  switch (time) {
    case 'morning':
      return { bg1: '#0d1528', bg2: '#1a2540', bg3: '#0a0f1a', tint: 'rgba(100,150,255,0.05)' };
    case 'afternoon':
      return { bg1: '#0f1830', bg2: '#1d2d50', bg3: '#0a1020', tint: 'rgba(150,180,255,0.05)' };
    case 'evening':
      return { bg1: '#0d1025', bg2: '#1a1840', bg3: '#080a18', tint: 'rgba(180,120,255,0.05)' };
    case 'night':
      return { bg1: '#0a0a1a', bg2: '#0d0d2a', bg3: '#050510', tint: 'rgba(100,100,200,0.03)' };
    case 'late-night':
      return { bg1: '#08051a', bg2: '#0d0825', bg3: '#04020d', tint: 'rgba(150,80,200,0.05)' };
  }
}

export function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function pickRandomN<T>(arr: T[], n: number): T[] {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, n);
}

export function shouldTrigger(probability: number): boolean {
  return Math.random() < probability;
}

export function getMoodNoteCategories(mood: MoodType): string[] {
  switch (mood) {
    case 'cozy': return ['comforting', 'appreciative', 'nostalgic'];
    case 'sleepy': return ['sleepy', 'comforting', 'reassuring'];
    case 'missing-you': return ['romantic', 'nostalgic', 'comforting'];
    case 'happy': return ['funny', 'chaoticCute', 'appreciative'];
    case 'emotional': return ['comforting', 'reassuring', 'romantic'];
    case 'chaotic': return ['chaoticCute', 'funny', 'romantic'];
    case 'rainy-night': return ['nostalgic', 'sleepy', 'comforting'];
    case 'calm': return ['reassuring', 'appreciative', 'comforting'];
  }
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

// === Emotional Presence System (localStorage) ===
const STORAGE_KEY = 'our-universe-state';

export interface UniverseState {
  visitCount: number;
  firstVisit: string;
  lastVisit: string;
  discoveredSecrets: string[];
  favoriteMood: MoodType | null;
  moodHistory: MoodType[];
  lateNightVisits: number;
  lettersOpened: number[];
  totalInteractions: number;
  constellationsFound: number;
}

function defaultState(): UniverseState {
  return {
    visitCount: 0,
    firstVisit: new Date().toISOString(),
    lastVisit: new Date().toISOString(),
    discoveredSecrets: [],
    favoriteMood: null,
    moodHistory: [],
    lateNightVisits: 0,
    lettersOpened: [],
    totalInteractions: 0,
    constellationsFound: 0,
  };
}

export function loadState(): UniverseState {
  if (typeof window === 'undefined') return defaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    return { ...defaultState(), ...JSON.parse(raw) };
  } catch {
    return defaultState();
  }
}

export function saveState(state: UniverseState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function recordVisit(): UniverseState {
  const state = loadState();
  state.visitCount += 1;
  state.lastVisit = new Date().toISOString();
  if (isAfterMidnight()) {
    state.lateNightVisits += 1;
  }
  saveState(state);
  return state;
}

export function recordInteraction(state: UniverseState): UniverseState {
  state.totalInteractions += 1;
  saveState(state);
  return state;
}

export function recordSecret(state: UniverseState, secretId: string): UniverseState {
  if (!state.discoveredSecrets.includes(secretId)) {
    state.discoveredSecrets.push(secretId);
    saveState(state);
  }
  return state;
}

export function recordMood(state: UniverseState, mood: MoodType): UniverseState {
  state.moodHistory.push(mood);
  // Track favorite
  const counts: Record<string, number> = {};
  state.moodHistory.forEach(m => { counts[m] = (counts[m] || 0) + 1; });
  state.favoriteMood = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] as MoodType || null;
  saveState(state);
  return state;
}

export function getHoursSinceLastVisit(): number {
  const state = loadState();
  const last = new Date(state.lastVisit);
  const now = new Date();
  return (now.getTime() - last.getTime()) / (1000 * 60 * 60);
}

export function isReturningVisitor(): boolean {
  return loadState().visitCount > 1;
}

export function getVisitIntensity(): 'new' | 'returning' | 'frequent' | 'devoted' {
  const count = loadState().visitCount;
  if (count <= 1) return 'new';
  if (count <= 5) return 'returning';
  if (count <= 20) return 'frequent';
  return 'devoted';
}
