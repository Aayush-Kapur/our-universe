'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cozyRoomNotes } from '@/lib/data';
import { pickRandom } from '@/lib/engine';
import Modal from './ui/Modal';

interface CozyRoomProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CozyRoom({ isOpen, onClose }: CozyRoomProps) {
  const [lampOn, setLampOn] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerNote, setDrawerNote] = useState('');
  const [catPurring, setCatPurring] = useState(false);
  const [vinylSpinning, setVinylSpinning] = useState(false);
  const [polaroidVisible, setPolaroidVisible] = useState(false);
  const [stickyVisible, setStickyVisible] = useState(false);

  const toggleDrawer = () => {
    if (!drawerOpen) setDrawerNote(pickRandom(cozyRoomNotes));
    setDrawerOpen(!drawerOpen);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="sm:max-w-2xl">
      <div className="text-center mb-4">
        <h2 className="text-xl font-serif text-white/90 text-glow">The Cozy Room</h2>
        <p className="text-xs text-white/30">a safe place, just for Gudiya</p>
      </div>

      {/* Room Scene */}
      <div
        className="relative w-full h-56 sm:h-72 md:h-80 rounded-xl overflow-hidden select-none"
        style={{
          background: lampOn
            ? 'linear-gradient(180deg, #1a1520 0%, #2a1f30 40%, #1f1820 100%)'
            : 'linear-gradient(180deg, #0a080d 0%, #12101a 40%, #0a080d 100%)',
          transition: 'background 1s ease',
        }}
      >
        {/* Window with rain */}
        <div className="absolute top-3 sm:top-4 left-1/2 -translate-x-1/2 w-24 sm:w-32 h-20 sm:h-24 rounded-lg border-2 border-white/10 overflow-hidden">
          <div className="w-full h-full bg-gradient-to-b from-[#1a2540]/80 to-[#0d1528]/80 relative">
            {Array.from({ length: 15 }).map((_, i) => (
              <div
                key={`rain-${i}`}
                className="raindrop"
                style={{
                  left: `${(i * 7 + 3) % 100}%`,
                  height: `${12 + (i % 4) * 3}px`,
                  animationDuration: `${0.8 + (i % 3) * 0.2}s`,
                  animationDelay: `${(i * 0.15) % 2}s`,
                  opacity: 0.4,
                }}
              />
            ))}
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={`wstar-${i}`}
                className="absolute w-1 h-1 bg-white/40 rounded-full animate-twinkle"
                style={{
                  left: `${15 + i * 18}%`,
                  top: `${10 + (i * 13) % 35}%`,
                  animationDelay: `${i * 0.7}s`,
                }}
              />
            ))}
            {/* A + A carved in windowsill */}
            <div className="absolute bottom-0.5 right-1 text-[6px] text-white/15 font-serif italic">A + A</div>
          </div>
          <div className="absolute inset-0 border border-white/5" />
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/10" />
          <div className="absolute top-1/2 left-0 right-0 h-px bg-white/10" />
        </div>

        {/* Lamp */}
        <motion.div
          className="absolute bottom-12 sm:bottom-14 left-4 sm:left-8 cursor-pointer"
          onClick={() => setLampOn(!lampOn)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <div className="w-1 h-12 bg-white/20 mx-auto" />
          <div
            className="w-8 h-5 -mt-1 mx-auto rounded-t-full transition-all duration-700"
            style={{
              background: lampOn ? 'linear-gradient(180deg, #ffd89b, #d4a574)' : '#444',
              boxShadow: lampOn ? '0 0 30px rgba(255, 216, 155, 0.4)' : 'none',
            }}
          />
          {lampOn && (
            <div
              className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-24 h-24 rounded-full animate-breathe"
              style={{ background: 'radial-gradient(circle, rgba(255,216,155,0.15) 0%, transparent 70%)' }}
            />
          )}
        </motion.div>

        {/* Vinyl Player */}
        <motion.div
          className="absolute top-28 sm:top-32 left-3 sm:left-6 cursor-pointer"
          onClick={() => setVinylSpinning(!vinylSpinning)}
          whileHover={{ scale: 1.05 }}
        >
          <div className="w-10 h-7 rounded-sm" style={{
            background: lampOn ? '#5a4a3a' : '#2a2020',
            transition: 'background 1s',
          }}>
            {/* Vinyl disc */}
            <motion.div
              className="w-5 h-5 rounded-full mx-auto mt-0.5 border border-white/10"
              style={{ background: lampOn ? '#1a1a1a' : '#111' }}
              animate={vinylSpinning ? { rotate: 360 } : {}}
              transition={vinylSpinning ? { duration: 2, repeat: Infinity, ease: 'linear' } : {}}
            >
              <div className="w-1.5 h-1.5 rounded-full bg-white/20 mx-auto mt-[7px]" />
            </motion.div>
          </div>
          <p className="text-[7px] text-white/15 text-center mt-0.5">♪ vinyl</p>
        </motion.div>

        {/* Bookshelf */}
        <div className="absolute bottom-12 sm:bottom-14 right-4 sm:right-8 flex gap-1">
          {['#8B4513', '#6B3A2A', '#A0522D', '#DEB887', '#8B6914'].map((color, i) => (
            <div
              key={`book-${i}`}
              className="rounded-t-sm"
              style={{
                width: `${7 + (i % 3)}px`,
                height: `${22 + (i * 5) % 12}px`,
                background: color,
                opacity: lampOn ? 0.7 : 0.3,
                transition: 'opacity 1s',
              }}
            />
          ))}
        </div>

        {/* Polaroid on wall - clickable */}
        <motion.div
          className="absolute top-4 sm:top-6 right-4 sm:right-8 cursor-pointer"
          onClick={() => setPolaroidVisible(!polaroidVisible)}
          whileHover={{ rotate: 3, scale: 1.1 }}
        >
          <div className="w-8 h-10 bg-white/80 rounded-sm p-0.5 shadow-md" style={{
            transform: 'rotate(-5deg)',
            opacity: lampOn ? 0.7 : 0.2,
            transition: 'opacity 1s',
          }}>
            <div className="w-full h-6 bg-gradient-to-br from-amber-900/40 to-purple-900/40 rounded-sm" />
            <p className="text-[4px] text-gray-600 text-center mt-0.5 font-serif">J & G</p>
          </div>
        </motion.div>

        {/* Sticky note on wall */}
        <motion.div
          className="absolute top-6 sm:top-8 left-16 sm:left-24 cursor-pointer"
          onClick={() => setStickyVisible(!stickyVisible)}
          whileHover={{ rotate: -2, scale: 1.1 }}
          style={{ opacity: lampOn ? 0.6 : 0.15, transition: 'opacity 1s' }}
        >
          <div className="w-7 h-7 rounded-sm" style={{ background: '#ffeaa7', transform: 'rotate(3deg)' }}>
            <p className="text-[4px] text-gray-700 p-0.5 font-serif">I love you,{'\n'}Gudiya ♡</p>
          </div>
        </motion.div>

        {/* Cat */}
        <motion.div
          className="absolute bottom-14 right-1/3 cursor-pointer"
          onClick={() => setCatPurring(!catPurring)}
          whileHover={{ scale: 1.1 }}
          animate={{ y: catPurring ? [-1, 1, -1] : 0 }}
          transition={{ duration: 1, repeat: catPurring ? Infinity : 0 }}
        >
          <span className="text-2xl" style={{ filter: lampOn ? 'none' : 'brightness(0.4)' }}>🐱</span>
          <AnimatePresence>
            {catPurring && (
              <motion.p
                className="absolute -top-4 left-1/2 -translate-x-1/2 text-[10px] text-white/40 whitespace-nowrap"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                purrr...
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Couch */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 sm:w-40 h-10 sm:h-12">
          <div className="w-full h-8 rounded-t-lg" style={{
            background: lampOn ? 'linear-gradient(180deg, #4a3a5a, #3a2a4a)' : 'linear-gradient(180deg, #2a2030, #1a1520)',
            transition: 'background 1s',
          }} />
          <div className="w-full h-4 rounded-b-sm" style={{
            background: lampOn ? '#3a2a4a' : '#1a1520',
            transition: 'background 1s',
          }} />
          <div className="absolute top-1 left-3 w-8 h-5 rounded-lg bg-white/5" />
          <div className="absolute top-1 right-3 w-8 h-5 rounded-lg bg-white/5" />
        </div>

        {/* Drawer */}
        <motion.div
          className="absolute bottom-2 left-14 sm:left-20 cursor-pointer"
          onClick={toggleDrawer}
          whileHover={{ scale: 1.05 }}
        >
          <div className="w-12 h-8 rounded-t-sm" style={{
            background: lampOn ? '#5a4a3a' : '#2a2020',
            transition: 'background 1s',
          }}>
            <div className="w-2 h-1 bg-white/20 mx-auto mt-3 rounded-full" />
          </div>
        </motion.div>

        {/* Floating dust particles */}
        {lampOn && Array.from({ length: 6 }).map((_, i) => (
          <motion.div
            key={`dust-${i}`}
            className="absolute w-0.5 h-0.5 bg-white/15 rounded-full"
            style={{ left: `${20 + i * 12}%`, top: `${30 + (i * 7) % 30}%` }}
            animate={{
              y: [-5, 5, -5],
              x: [-3, 3, -3],
              opacity: [0.1, 0.3, 0.1],
            }}
            transition={{
              duration: 4 + i,
              repeat: Infinity,
              delay: i * 0.5,
            }}
          />
        ))}

        {/* Floor */}
        <div className="absolute bottom-0 left-0 right-0 h-2" style={{
          background: lampOn ? 'linear-gradient(90deg, #2a1f20, #3a2a30, #2a1f20)' : '#151015',
          transition: 'background 1s',
        }} />
      </div>

      {/* Polaroid detail popup */}
      <AnimatePresence>
        {polaroidVisible && (
          <motion.div
            className="mt-3 glass rounded-xl p-4 text-center"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            <p className="text-xs text-white/30 mb-1">📸 a polaroid on the wall</p>
            <p className="text-sm text-white/50 font-serif italic">&ldquo;Jimmy & Gudiya — somewhere between laughter and forever.&rdquo;</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sticky note detail */}
      <AnimatePresence>
        {stickyVisible && !polaroidVisible && (
          <motion.div
            className="mt-3 glass rounded-xl p-4 text-center"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            <p className="text-xs text-white/30 mb-1">📝 a sticky note in Jimmy&apos;s handwriting</p>
            <p className="text-sm text-white/50 font-serif italic">&ldquo;Gudiya, this room will always be yours. — J&rdquo;</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Drawer Note */}
      <AnimatePresence>
        {drawerOpen && !polaroidVisible && !stickyVisible && (
          <motion.div
            className="mt-3 glass rounded-xl p-4"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <p className="text-xs text-white/30 mb-2">📝 You found a note...</p>
            <p className="text-sm text-white/60 font-serif italic">&ldquo;{drawerNote}&rdquo;</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Room controls */}
      <div className="flex items-center justify-center gap-3 sm:gap-4 mt-3 sm:mt-4 flex-wrap">
        <button onClick={() => setLampOn(!lampOn)} className="text-xs text-white/30 hover:text-white/60 transition-colors flex items-center gap-1 py-1.5 px-2">
          {lampOn ? '💡' : '🌑'} lamp
        </button>
        <button onClick={() => setVinylSpinning(!vinylSpinning)} className="text-xs text-white/30 hover:text-white/60 transition-colors flex items-center gap-1 py-1.5 px-2">
          {vinylSpinning ? '⏸️' : '🎵'} vinyl
        </button>
        <button onClick={toggleDrawer} className="text-xs text-white/30 hover:text-white/60 transition-colors flex items-center gap-1 py-1.5 px-2">
          🗄️ drawer
        </button>
        <button onClick={() => setCatPurring(!catPurring)} className="text-xs text-white/30 hover:text-white/60 transition-colors flex items-center gap-1 py-1.5 px-2">
          🐱 pet cat
        </button>
      </div>
    </Modal>
  );
}
