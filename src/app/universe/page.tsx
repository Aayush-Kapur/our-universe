'use client';
import { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MoodType, moodConfig, unlockNotifications } from '@/lib/data';
import { useHasMounted, useMousePosition } from '@/lib/hooks';
import {
  isAfterMidnight, recordMood, recordStarClick, recordTimeSpent,
  loadState, saveState, pickRandom, getUnlockedRooms, getNewlyUnlockedRooms,
  getAtmosphereModifier, UnlockableRoom,
} from '@/lib/engine';

import StarField from '@/components/StarField';
import ParticleSystem from '@/components/ParticleSystem';
import Moon from '@/components/Moon';
import FloatingQuotes from '@/components/FloatingQuotes';
import LoveNotes from '@/components/LoveNotes';
import MoodEngine from '@/components/MoodEngine';
import ShootingStar from '@/components/ShootingStar';
import RareEvents from '@/components/RareEvents';
import CursorGlow from '@/components/CursorGlow';
import RainOverlay from '@/components/RainOverlay';
import AmbientAudio from '@/components/AmbientAudio';
import OpenWhenLetters from '@/components/OpenWhenLetters';
import DreamJournal from '@/components/DreamJournal';
import FutureMessages from '@/components/FutureMessages';
import CozyRoom from '@/components/CozyRoom';
import Modal from '@/components/ui/Modal';

// Phase 2 imports
import UniverseEvents from '@/components/UniverseEvents';
import Companion from '@/components/Companion';
import LoreFragments from '@/components/LoreFragments';
import Observatory from '@/components/Observatory';
import DreamTrain from '@/components/DreamTrain';
import Rooftop from '@/components/Rooftop';
import UnderwaterMemories from '@/components/UnderwaterMemories';
import LanternFestival from '@/components/LanternFestival';
import VHSArchive from '@/components/VHSArchive';

// Phase 3 imports
import DreamWorldGenerator from '@/components/DreamWorldGenerator';
import EmotionalTarot from '@/components/EmotionalTarot';
import FogWindow from '@/components/FogWindow';
import JimmyFM from '@/components/JimmyFM';

export default function UniversePage() {
  const mounted = useHasMounted();
  const mouse = useMousePosition();
  const [mood, setMood] = useState<MoodType>('calm');
  const [moodPanelOpen, setMoodPanelOpen] = useState(false);
  const [entered, setEntered] = useState(false);
  const [idle, setIdle] = useState(false);
  const idleTimer = useRef<NodeJS.Timeout | null>(null);

  // Modal states
  const [starModal, setStarModal] = useState<{ text: string; type: string } | null>(null);
  const [showLetters, setShowLetters] = useState(false);
  const [showDreams, setShowDreams] = useState(false);
  const [showFuture, setShowFuture] = useState(false);
  const [showCozyRoom, setShowCozyRoom] = useState(false);
  const [showNav, setShowNav] = useState(false);

  // Phase 2 modal states
  const [showObservatory, setShowObservatory] = useState(false);
  const [showDreamTrain, setShowDreamTrain] = useState(false);
  const [showRooftop, setShowRooftop] = useState(false);
  const [showUnderwater, setShowUnderwater] = useState(false);
  const [showLanternFest, setShowLanternFest] = useState(false);
  const [showVHS, setShowVHS] = useState(false);
  const [unlockedRooms, setUnlockedRooms] = useState<UnlockableRoom[]>([]);
  const [unlockNotification, setUnlockNotification] = useState<string | null>(null);
  const sessionStart = useRef(Date.now());

  // Phase 3 modal states
  const [showDreamWorld, setShowDreamWorld] = useState(false);
  const [showTarot, setShowTarot] = useState(false);
  const [showFogWindow, setShowFogWindow] = useState(false);

  // Entry animation
  useEffect(() => {
    if (mounted) setTimeout(() => setEntered(true), 300);
  }, [mounted]);

  // Auto-set mood based on time
  useEffect(() => {
    if (!mounted) return;
    if (isAfterMidnight()) {
      setMood('sleepy');
    }

    // Check for unlocked rooms
    const state = loadState();
    const newUnlocks = getNewlyUnlockedRooms(state);
    if (newUnlocks.length > 0) {
      // Show notification for first new unlock
      const firstUnlock = newUnlocks[0];
      state.roomsDiscovered.push(firstUnlock.id);
      saveState(state);
      setTimeout(() => {
        setUnlockNotification(unlockNotifications[firstUnlock.id] || 'Something new appeared...');
        setTimeout(() => setUnlockNotification(null), 8000);
      }, 10000);
    }
    // Unlock all rooms for testing
    import('@/lib/engine').then(({ UNLOCKABLE_ROOMS }) => {
      setUnlockedRooms(UNLOCKABLE_ROOMS);
    });

    // Session time tracking
    return () => {
      const elapsed = Math.floor((Date.now() - sessionStart.current) / 1000);
      if (elapsed > 10) {
        const s = loadState();
        recordTimeSpent(s, elapsed);
      }
    };
  }, [mounted]);

  // Idle detection — universe goes into dreamy mode after 60s of no movement
  useEffect(() => {
    const resetIdle = () => {
      setIdle(false);
      if (idleTimer.current) clearTimeout(idleTimer.current);
      idleTimer.current = setTimeout(() => setIdle(true), 60000);
    };
    resetIdle();
    window.addEventListener('mousemove', resetIdle);
    window.addEventListener('touchstart', resetIdle);
    window.addEventListener('click', resetIdle);
    return () => {
      window.removeEventListener('mousemove', resetIdle);
      window.removeEventListener('touchstart', resetIdle);
      window.removeEventListener('click', resetIdle);
      if (idleTimer.current) clearTimeout(idleTimer.current);
    };
  }, []);

  const handleMoodChange = useCallback((m: MoodType) => {
    setMood(m);
    const state = loadState();
    recordMood(state, m);
  }, []);

  const handleStarClick = useCallback((content: { text: string; type: string }) => {
    setStarModal(content);
    // Track star clicks for progression
    const state = loadState();
    recordStarClick(state);
    // Re-check unlocks
    const newUnlocks = getNewlyUnlockedRooms(state);
    if (newUnlocks.length > 0) {
      const firstUnlock = newUnlocks[0];
      state.roomsDiscovered.push(firstUnlock.id);
      saveState(state);
      setTimeout(() => {
        setUnlockNotification(unlockNotifications[firstUnlock.id] || 'Something new appeared...');
        setTimeout(() => setUnlockNotification(null), 8000);
      }, 2000);
      setUnlockedRooms(getUnlockedRooms(state));
    }
  }, []);

  const config = moodConfig[mood];

  if (!mounted) return null;

  // Parallax offsets
  const px = (mouse.x / window.innerWidth - 0.5) * 2;
  const py = (mouse.y / window.innerHeight - 0.5) * 2;

  return (
    <motion.div
      className="min-h-screen relative overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: entered ? 1 : 0 }}
      transition={{ duration: 1.5 }}
    >
      {/* === BREATHING WORLD WRAPPER === */}
      {/* The entire universe slowly breathes — nearly imperceptible scale/drift */}
      <motion.div
        className="fixed inset-0"
        animate={{
          scale: [1, 1.008, 1.003, 1.01, 1],
          x: [0, 2, -1, 1, 0],
          y: [0, -1, 1, -0.5, 0],
        }}
        transition={{
          duration: 30,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        style={{ transformOrigin: '50% 50%' }}
      >
        {/* Dynamic background gradient */}
        <div
          className="fixed inset-0 transition-all duration-[3000ms]"
          style={{
            background: `linear-gradient(180deg, ${config.gradient[0]} 0%, ${config.gradient[1]} 50%, ${config.gradient[2]} 100%)`,
          }}
        />

        {/* === DEEP NEBULA SYSTEM — 4 layers with parallax === */}
        <div className="fixed inset-0 pointer-events-none">
          {/* Layer 1: Deep background nebula — large, very slow */}
          <motion.div
            className="absolute rounded-full"
            style={{
              width: 900,
              height: 900,
              top: `calc(5% + ${py * -18}px)`,
              left: `calc(5% + ${px * -18}px)`,
              background: `radial-gradient(circle, ${config.particleColor}0a 0%, ${config.particleColor}04 40%, transparent 70%)`,
            }}
            animate={{
              scale: [1, 1.06, 1],
              opacity: [0.25, 0.35, 0.25],
            }}
            transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
          />

          {/* Layer 2: Lavender haze — drifting slowly */}
          <motion.div
            className="absolute rounded-full"
            style={{
              width: 700,
              height: 700,
              bottom: `calc(5% + ${py * 12}px)`,
              right: `calc(0% + ${px * 12}px)`,
              background: `radial-gradient(circle, rgba(180,160,220,0.04) 0%, rgba(180,160,220,0.01) 50%, transparent 70%)`,
            }}
            animate={{
              scale: [1, 1.04, 1],
              x: [-10, 10, -10],
              opacity: [0.15, 0.25, 0.15],
            }}
            transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
          />

          {/* Layer 3: Silver moonlight bleed */}
          <motion.div
            className="absolute rounded-full"
            style={{
              width: 500,
              height: 500,
              top: `calc(3% + ${py * -8}px)`,
              right: `calc(5% + ${px * -10}px)`,
              background: `radial-gradient(circle, rgba(240,235,255,0.03) 0%, rgba(200,190,220,0.01) 50%, transparent 70%)`,
            }}
            animate={{
              opacity: [0.3, 0.5, 0.3],
            }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          />

          {/* Layer 4: Deep purple nebula — very subtle */}
          <motion.div
            className="absolute rounded-full"
            style={{
              width: 600,
              height: 600,
              top: `calc(45% + ${py * -6}px)`,
              left: `calc(55% + ${px * -6}px)`,
              background: `radial-gradient(circle, rgba(100,50,150,0.035) 0%, transparent 65%)`,
            }}
            animate={{
              scale: [1, 1.03, 1],
              opacity: [0.6, 0.9, 0.6],
            }}
            transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut', delay: 7 }}
          />
        </div>

        {/* === FOG LAYERS — multi-depth === */}
        {/* Bottom fog — closest, responds most to mouse */}
        <div
          className="fixed bottom-0 left-0 right-0 h-48 z-[2] pointer-events-none"
          style={{
            background: `linear-gradient(to top, ${config.gradient[2]}dd 0%, ${config.gradient[2]}40 50%, transparent 100%)`,
            transform: `translateY(${py * 5}px)`,
            transition: 'transform 0.7s ease-out, background 3s ease',
          }}
        />
        {/* Mid fog — atmospheric haze */}
        <motion.div
          className="fixed bottom-0 left-0 right-0 h-80 z-[1] pointer-events-none"
          style={{
            background: `linear-gradient(to top, ${config.gradient[2]}15 0%, transparent 100%)`,
            transform: `translateY(${py * 2}px)`,
          }}
          animate={{
            opacity: [0.5, 0.7, 0.5],
          }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        />
        {/* Top atmospheric veil */}
        <div
          className="fixed top-0 left-0 right-0 h-32 z-[2] pointer-events-none opacity-20"
          style={{
            background: `linear-gradient(to bottom, ${config.gradient[0]}90 0%, transparent 100%)`,
            transition: 'background 3s ease',
          }}
        />
      </motion.div>

      {/* Canvas layers */}
      <StarField mood={mood} onStarClick={handleStarClick} />
      <ParticleSystem mood={mood} />
      <Moon mood={mood} />
      <FloatingQuotes mood={mood} />
      <ShootingStar />
      <RareEvents />
      <RainOverlay mood={mood} />
      <CursorGlow />
      <AmbientAudio mood={mood} />

      {/* === CINEMATIC FILM GRAIN === */}
      <div className="film-grain fixed inset-0 z-[6] pointer-events-none" />

      {/* Idle mode breathing overlay */}
      <AnimatePresence>
        {idle && (
          <motion.div
            className="fixed inset-0 z-[3] pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 3 }}
          >
            <motion.div
              className="w-full h-full"
              style={{
                background: `radial-gradient(ellipse at 50% 50%, ${config.particleColor}05 0%, transparent 60%)`,
              }}
              animate={{
                opacity: [0.3, 0.6, 0.3],
                scale: [1, 1.05, 1],
              }}
              transition={{
                duration: 6,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation Hub */}
      <div className="fixed top-4 sm:top-6 left-1/2 -translate-x-1/2 z-30">
        <motion.button
          onClick={() => setShowNav(!showNav)}
          className="glass rounded-full px-4 py-2 sm:px-5 sm:py-2.5 text-xs sm:text-sm text-white/50 hover:text-white/80 font-light tracking-widest transition-colors duration-300"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.97 }}
        >
          ✦ explore ✦
        </motion.button>

        <AnimatePresence>
          {showNav && (
            <motion.div
              className="absolute top-12 sm:top-14 left-1/2 -translate-x-1/2 glass-strong rounded-2xl p-3 sm:p-4 w-[200px] sm:min-w-[220px]"
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.3 }}
            >
              {/* Core rooms */}
              {[
                { label: 'Open When Letters', emoji: '💌', action: () => setShowLetters(true) },
                { label: 'Dream Journal', emoji: '📖', action: () => setShowDreams(true) },
                { label: 'Future Messages', emoji: '🔮', action: () => setShowFuture(true) },
                { label: 'The Cozy Room', emoji: '🏠', action: () => setShowCozyRoom(true) },
                { label: 'Dream Worlds', emoji: '🌌', action: () => setShowDreamWorld(true) },
                { label: 'Tarot Reading', emoji: '🃏', action: () => setShowTarot(true) },
                { label: 'Fog Window', emoji: '🌫️', action: () => setShowFogWindow(true) },
              ].map((item, i) => (
                <motion.button
                  key={`core-${i}`}
                  onClick={() => { item.action(); setShowNav(false); }}
                  className="w-full flex items-center gap-3 px-3 py-3 sm:py-2.5 rounded-xl text-sm text-white/50 hover:text-white/80 hover:bg-white/5 font-light transition-all duration-200 text-left"
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.97 }}
                >
                  <span>{item.emoji}</span>
                  <span>{item.label}</span>
                </motion.button>
              ))}

              {/* Unlocked rooms divider + items */}
              {unlockedRooms.length > 0 && (
                <div className="border-t border-white/5 my-1 pt-1">
                  {unlockedRooms.map((room) => {
                    const roomActions: Record<string, () => void> = {
                      'observatory': () => setShowObservatory(true),
                      'dream-train': () => setShowDreamTrain(true),
                      'rooftop': () => setShowRooftop(true),
                      'underwater': () => setShowUnderwater(true),
                      'lantern-festival': () => setShowLanternFest(true),
                      'vhs-archive': () => setShowVHS(true),
                    };
                    return (
                      <motion.button
                        key={room.id}
                        onClick={() => { roomActions[room.id]?.(); setShowNav(false); }}
                        className="w-full flex items-center gap-3 px-3 py-3 sm:py-2.5 rounded-xl text-sm text-white/50 hover:text-white/80 hover:bg-white/5 font-light transition-all duration-200 text-left"
                        whileHover={{ x: 4 }}
                        whileTap={{ scale: 0.97 }}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                      >
                        <span>{room.emoji}</span>
                        <span>{room.label}</span>
                      </motion.button>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mood Engine */}
      <MoodEngine
        mood={mood}
        onMoodChange={handleMoodChange}
        isOpen={moodPanelOpen}
        onToggle={() => setMoodPanelOpen(!moodPanelOpen)}
      />

      {/* Love Notes */}
      <LoveNotes mood={mood} />

      {/* Star Click Modal */}
      <Modal isOpen={!!starModal} onClose={() => setStarModal(null)}>
        {starModal && (
          <motion.div
            className="text-center py-4"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <motion.div
              className="text-4xl mb-4"
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              {starModal.type === 'easter-egg' ? '🌟' : '✨'}
            </motion.div>
            <p className="text-xs text-white/30 uppercase tracking-widest mb-3">
              {starModal.type === 'easter-egg' ? 'secret discovered' : `a ${starModal.type} moment`}
            </p>
            <p className="text-base md:text-lg text-white/70 font-serif italic leading-relaxed">
              &ldquo;{starModal.text}&rdquo;
            </p>
          </motion.div>
        )}
      </Modal>

      {/* Sub-experiences — Core */}
      <OpenWhenLetters isOpen={showLetters} onClose={() => setShowLetters(false)} />
      <DreamJournal isOpen={showDreams} onClose={() => setShowDreams(false)} />
      <FutureMessages isOpen={showFuture} onClose={() => setShowFuture(false)} />
      <CozyRoom isOpen={showCozyRoom} onClose={() => setShowCozyRoom(false)} />

      {/* Sub-experiences — Phase 2 Unlockable Rooms */}
      <Observatory isOpen={showObservatory} onClose={() => setShowObservatory(false)} />
      <DreamTrain isOpen={showDreamTrain} onClose={() => setShowDreamTrain(false)} />
      <Rooftop isOpen={showRooftop} onClose={() => setShowRooftop(false)} />
      <UnderwaterMemories isOpen={showUnderwater} onClose={() => setShowUnderwater(false)} />
      <LanternFestival isOpen={showLanternFest} onClose={() => setShowLanternFest(false)} />
      <VHSArchive isOpen={showVHS} onClose={() => setShowVHS(false)} />

      {/* Phase 3 Rooms */}
      <DreamWorldGenerator isOpen={showDreamWorld} onClose={() => setShowDreamWorld(false)} />
      <EmotionalTarot isOpen={showTarot} onClose={() => setShowTarot(false)} />
      <FogWindow isOpen={showFogWindow} onClose={() => setShowFogWindow(false)} />

      {/* Living Systems */}
      <UniverseEvents />
      <Companion />
      <LoreFragments />
      <JimmyFM />

      {/* Unlock notification */}
      <AnimatePresence>
        {unlockNotification && (
          <motion.div
            className="fixed top-14 sm:top-16 left-1/2 -translate-x-1/2 z-50 max-w-[85vw] sm:max-w-sm"
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="glass-strong rounded-2xl px-5 py-3 text-center glow-soft border border-white/10">
              <p className="text-xs sm:text-sm text-white/70 font-light font-serif italic">{unlockNotification}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom hint — hidden on mobile to reduce clutter */}
      <motion.p
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 text-[9px] sm:text-[10px] text-white/15 font-light tracking-widest hidden sm:block"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 5, duration: 2 }}
      >
        click the stars · explore the universe · discover secrets
      </motion.p>
    </motion.div>
  );
}
