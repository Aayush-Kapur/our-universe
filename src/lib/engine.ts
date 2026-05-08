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

export function getWeeklySeed(): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  const week = Math.floor(((now.getTime() - start.getTime()) / 86400000 + start.getDay() + 1) / 7);
  return now.getFullYear() * 100 + week;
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

export function isNightTime(): boolean {
  const hour = new Date().getHours();
  return hour >= 21 || hour < 5;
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

export type EmotionalProfile = 'gentle' | 'explorer' | 'nostalgic' | 'chaotic' | 'devoted';

export type NightlyEvent = 
  | 'comet-night' | 'lantern-night' | 'piano-evening' | 'cosmic-storm'
  | 'snowfall' | 'moon-whisper' | 'vhs-nostalgia' | 'northern-lights' | 'clear-night';

export interface UniverseState {
  // Core tracking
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

  // Deep emotional tracking (Phase 2)
  totalTimeSpent: number;           // cumulative seconds
  sessionDurations: number[];       // last 20 session lengths
  visitDays: string[];              // unique day strings
  lateNightStreak: number;          // consecutive late-night visits
  roomsDiscovered: string[];        // unlocked room IDs
  constellationsFormed: string[];   // completed constellation IDs
  constellationProgress: Record<string, number[]>; // constellation ID -> star indices
  companionBond: number;            // 0-100 bond level with Mochi
  companionInteractions: number;
  companionLastSeen: string;        // ISO timestamp
  secretsTimeline: { id: string; date: string }[];
  emotionalProfile: EmotionalProfile;
  unlockedEvents: string[];
  dailyEventSeen: string;           // today's event ID
  nightsVisited: number;
  dreamJournalViews: number;
  starClickCount: number;
  consecutiveDays: number;          // streak of consecutive visit days
  lastVisitDay: string;             // YYYY-MM-DD of last visit
  loreFragmentsFound: string[];
  lanternsReleased: number;
  observatoryVisits: number;

  // Phase 3
  lastTarotPull: string;             // YYYY-MM-DD of last tarot pull
  collectedTarot: string[];          // collected tarot card IDs
  dreamWorldsVisited: number;
  fogWindowDraws: number;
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

    // Phase 2 defaults
    totalTimeSpent: 0,
    sessionDurations: [],
    visitDays: [],
    lateNightStreak: 0,
    roomsDiscovered: [],
    constellationsFormed: [],
    constellationProgress: {},
    companionBond: 0,
    companionInteractions: 0,
    companionLastSeen: '',
    secretsTimeline: [],
    emotionalProfile: 'gentle',
    unlockedEvents: [],
    dailyEventSeen: '',
    nightsVisited: 0,
    dreamJournalViews: 0,
    starClickCount: 0,
    consecutiveDays: 0,
    lastVisitDay: '',
    loreFragmentsFound: [],
    lanternsReleased: 0,
    observatoryVisits: 0,

    // Phase 3 defaults
    lastTarotPull: '',
    collectedTarot: [],
    dreamWorldsVisited: 0,
    fogWindowDraws: 0,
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

function getTodayString(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function recordVisit(): UniverseState {
  const state = loadState();
  state.visitCount += 1;
  state.lastVisit = new Date().toISOString();

  const today = getTodayString();

  // Track unique days
  if (!state.visitDays.includes(today)) {
    state.visitDays.push(today);
  }

  // Consecutive day streak
  if (state.lastVisitDay) {
    const lastDate = new Date(state.lastVisitDay);
    const todayDate = new Date(today);
    const diffDays = Math.floor((todayDate.getTime() - lastDate.getTime()) / 86400000);
    if (diffDays === 1) {
      state.consecutiveDays += 1;
    } else if (diffDays > 1) {
      state.consecutiveDays = 1;
    }
    // same day = no change
  } else {
    state.consecutiveDays = 1;
  }
  state.lastVisitDay = today;

  // Late night tracking
  if (isAfterMidnight() || isNightTime()) {
    state.lateNightVisits += 1;
    state.nightsVisited += 1;
    state.lateNightStreak += 1;
  } else {
    state.lateNightStreak = 0;
  }

  // Update emotional profile
  state.emotionalProfile = deriveEmotionalProfile(state);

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
    state.secretsTimeline.push({ id: secretId, date: new Date().toISOString() });
    saveState(state);
  }
  return state;
}

export function recordMood(state: UniverseState, mood: MoodType): UniverseState {
  state.moodHistory.push(mood);
  // Keep last 100 moods
  if (state.moodHistory.length > 100) state.moodHistory = state.moodHistory.slice(-100);
  // Track favorite
  const counts: Record<string, number> = {};
  state.moodHistory.forEach(m => { counts[m] = (counts[m] || 0) + 1; });
  state.favoriteMood = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] as MoodType || null;
  saveState(state);
  return state;
}

export function recordStarClick(state: UniverseState): UniverseState {
  state.starClickCount += 1;
  state.totalInteractions += 1;
  saveState(state);
  return state;
}

export function recordDreamView(state: UniverseState): UniverseState {
  state.dreamJournalViews += 1;
  saveState(state);
  return state;
}

export function recordCompanionInteraction(state: UniverseState): UniverseState {
  state.companionInteractions += 1;
  state.companionBond = Math.min(100, state.companionBond + 2);
  state.companionLastSeen = new Date().toISOString();
  saveState(state);
  return state;
}

export function recordTimeSpent(state: UniverseState, seconds: number): UniverseState {
  state.totalTimeSpent += seconds;
  state.sessionDurations.push(seconds);
  if (state.sessionDurations.length > 20) state.sessionDurations = state.sessionDurations.slice(-20);
  // Passive bond growth from time spent
  if (seconds > 120) {
    state.companionBond = Math.min(100, state.companionBond + 1);
  }
  saveState(state);
  return state;
}

export function recordLoreFragment(state: UniverseState, fragmentId: string): UniverseState {
  if (!state.loreFragmentsFound.includes(fragmentId)) {
    state.loreFragmentsFound.push(fragmentId);
    saveState(state);
  }
  return state;
}

export function recordLanternRelease(state: UniverseState): UniverseState {
  state.lanternsReleased += 1;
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

// === Phase 2: Universe Evolution Functions ===

export function getUniverseAge(): number {
  const state = loadState();
  const first = new Date(state.firstVisit);
  const now = new Date();
  return Math.floor((now.getTime() - first.getTime()) / 86400000);
}

export function deriveEmotionalProfile(state: UniverseState): EmotionalProfile {
  const recent = state.moodHistory.slice(-30);
  if (recent.length < 3) return 'gentle';

  const counts: Record<string, number> = {};
  recent.forEach(m => { counts[m] = (counts[m] || 0) + 1; });

  const topMood = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
  
  if (state.visitCount > 50) return 'devoted';
  if (['chaotic', 'happy'].includes(topMood || '')) return 'chaotic';
  if (['missing-you', 'emotional'].includes(topMood || '')) return 'nostalgic';
  if (state.starClickCount > 30 || state.discoveredSecrets.length > 10) return 'explorer';
  return 'gentle';
}

export function getNightlyEvent(): NightlyEvent {
  const seed = getDailySeed();
  const rng = seededRandom(seed);
  const roll = rng();

  if (roll < 0.125) return 'comet-night';
  if (roll < 0.25) return 'lantern-night';
  if (roll < 0.375) return 'piano-evening';
  if (roll < 0.475) return 'cosmic-storm';
  if (roll < 0.575) return 'snowfall';
  if (roll < 0.675) return 'moon-whisper';
  if (roll < 0.775) return 'vhs-nostalgia';
  if (roll < 0.875) return 'northern-lights';
  return 'clear-night';
}

export function getWeeklyTheme(): string {
  const seed = getWeeklySeed();
  const rng = seededRandom(seed);
  const themes = ['deep-space', 'warm-glow', 'ocean-drift', 'aurora', 'ember', 'twilight', 'crystal'];
  return themes[Math.floor(rng() * themes.length)];
}

export interface UnlockableRoom {
  id: string;
  label: string;
  emoji: string;
  description: string;
}

export const UNLOCKABLE_ROOMS: UnlockableRoom[] = [
  { id: 'observatory', label: 'Observatory', emoji: '🔭', description: 'A quiet place to watch the stars' },
  { id: 'dream-train', label: 'Dream Train', emoji: '🚂', description: 'A train through your dreams' },
  { id: 'rooftop', label: 'Rooftop', emoji: '🏔️', description: 'Above the city, under the stars' },
  { id: 'underwater', label: 'Underwater Memories', emoji: '🌊', description: 'Deep where memories drift' },
  { id: 'lantern-festival', label: 'Lantern Festival', emoji: '🏮', description: 'Release your wishes' },
  { id: 'vhs-archive', label: 'VHS Archive', emoji: '📼', description: 'Rewinding moments' },
];

export function checkUnlockCondition(roomId: string, state: UniverseState): boolean {
  switch (roomId) {
    case 'observatory': return state.visitCount >= 10;
    case 'dream-train': return state.dreamJournalViews >= 5;
    case 'rooftop': return state.lateNightVisits >= 3;
    case 'underwater': return state.starClickCount >= 20;
    case 'lantern-festival': return state.visitCount >= 15;
    case 'vhs-archive': return state.consecutiveDays >= 7;
    default: return false;
  }
}

export function getUnlockedRooms(state: UniverseState): UnlockableRoom[] {
  return UNLOCKABLE_ROOMS.filter(room => {
    if (state.roomsDiscovered.includes(room.id)) return true;
    if (checkUnlockCondition(room.id, state)) {
      // Auto-add to discovered
      state.roomsDiscovered.push(room.id);
      saveState(state);
      return true;
    }
    return false;
  });
}

export function getNewlyUnlockedRooms(state: UniverseState): UnlockableRoom[] {
  return UNLOCKABLE_ROOMS.filter(room => {
    if (state.roomsDiscovered.includes(room.id)) return false;
    return checkUnlockCondition(room.id, state);
  });
}

export interface AtmosphereModifier {
  starSpeedMultiplier: number;
  particleWarmth: number;      // 0-1, shifts particle color toward warm
  brightnessOffset: number;    // -0.3 to 0.3
  moonScale: number;           // 0.8 to 1.5
  goldenParticles: boolean;
  deeperPurple: boolean;
}

export function getAtmosphereModifier(state: UniverseState): AtmosphereModifier {
  const modifier: AtmosphereModifier = {
    starSpeedMultiplier: 1,
    particleWarmth: 0,
    brightnessOffset: 0,
    moonScale: 1,
    goldenParticles: false,
    deeperPurple: false,
  };

  const profile = state.emotionalProfile;
  const hoursSince = getHoursSinceLastVisit();

  // Frequent sleepy visits → calmer, deeper purple
  const sleepyCount = state.moodHistory.filter(m => m === 'sleepy' || m === 'calm').length;
  if (sleepyCount > 10) {
    modifier.starSpeedMultiplier = 0.7;
    modifier.deeperPurple = true;
  }

  // Emotional letter usage → warmer particles
  if (state.lettersOpened.length > 5) {
    modifier.particleWarmth = 0.3;
  }

  // Long absence → dimmer, gradually brightens
  if (hoursSince > 72) {
    modifier.brightnessOffset = -0.15;
  } else if (hoursSince > 24) {
    modifier.brightnessOffset = -0.05;
  }

  // Devoted visitors → golden particles
  if (state.visitCount > 50 || profile === 'devoted') {
    modifier.goldenParticles = true;
    modifier.brightnessOffset = Math.max(modifier.brightnessOffset, 0.1);
  }

  // Late night streak → bigger moon
  if (state.lateNightStreak >= 3) {
    modifier.moonScale = 1.3;
  }

  return modifier;
}

// === Companion (Mochi) System ===

export type CompanionStage = 'spark' | 'orb' | 'spirit' | 'guardian';

export function getCompanionStage(bond: number): CompanionStage {
  if (bond < 20) return 'spark';
  if (bond < 50) return 'orb';
  if (bond < 80) return 'spirit';
  return 'guardian';
}

export function getCompanionAppearChance(state: UniverseState): number {
  const stage = getCompanionStage(state.companionBond);
  switch (stage) {
    case 'spark': return 0.03;
    case 'orb': return 0.08;
    case 'spirit': return 0.15;
    case 'guardian': return 0.4;
  }
}

export function isCompanionMissing(state: UniverseState): boolean {
  if (!state.companionLastSeen) return false;
  const hoursSince = (Date.now() - new Date(state.companionLastSeen).getTime()) / (1000 * 60 * 60);
  return hoursSince > 72 && state.companionBond > 20;
}
