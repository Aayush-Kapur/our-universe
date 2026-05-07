'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MoodType, moodConfig } from '@/lib/data';

// === Procedural Audio Engine using Web Audio API ===
// No external files needed — all sounds generated in real-time

interface AudioLayer {
  gainNode: GainNode;
  sourceNodes: AudioBufferSourceNode[];
  oscillators: OscillatorNode[];
}

function createNoiseBuffer(ctx: AudioContext, duration: number, type: 'white' | 'pink' | 'brown'): AudioBuffer {
  const bufferSize = ctx.sampleRate * duration;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;

    if (type === 'white') {
      data[i] = white * 0.1;
    } else if (type === 'pink') {
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.015;
      b6 = white * 0.115926;
    } else {
      // Brown noise for rain/thunder
      b0 = (b0 + (0.02 * white)) / 1.02;
      data[i] = b0 * 2.0;
    }
  }
  return buffer;
}

function createRainBuffer(ctx: AudioContext, duration: number): AudioBuffer {
  const bufferSize = ctx.sampleRate * duration;
  const buffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate);
  const left = buffer.getChannelData(0);
  const right = buffer.getChannelData(1);

  let b0 = 0;
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    // Filtered noise for rain texture
    b0 = (b0 + (0.04 * white)) / 1.04;

    // Individual drop simulation
    const dropChance = Math.random();
    const drop = dropChance > 0.997 ? (Math.random() * 0.3) : 0;

    const stereoSpread = Math.random() * 0.3;
    left[i] = (b0 * 0.8 + drop) * 0.15 + stereoSpread * 0.02;
    right[i] = (b0 * 0.8 + drop) * 0.15 - stereoSpread * 0.02;
  }
  return buffer;
}

interface AmbientAudioProps {
  mood: MoodType;
}

export default function AmbientAudio({ mood }: AmbientAudioProps) {
  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const layersRef = useRef<Map<string, AudioLayer>>(new Map());
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.7);
  const [showControls, setShowControls] = useState(false);
  const [activated, setActivated] = useState(false);

  const config = moodConfig[mood];

  // Initialize audio context on user interaction
  const initAudio = useCallback(async () => {
    if (ctxRef.current) {
      if (ctxRef.current.state === 'suspended') {
        await ctxRef.current.resume();
      }
      setIsPlaying(true);
      setActivated(true);
      return;
    }

    const ctx = new AudioContext();
    ctxRef.current = ctx;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(volume, ctx.currentTime);
    masterGain.connect(ctx.destination);
    masterGainRef.current = masterGain;

    setIsPlaying(true);
    setActivated(true);
  }, [volume]);

  // Update volume
  useEffect(() => {
    if (masterGainRef.current && ctxRef.current) {
      masterGainRef.current.gain.linearRampToValueAtTime(
        isPlaying ? volume : 0,
        ctxRef.current.currentTime + 0.5
      );
    }
  }, [volume, isPlaying]);

  // Create/update sound layers based on mood
  useEffect(() => {
    if (!ctxRef.current || !masterGainRef.current || !isPlaying) return;

    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    const ambience = config.ambience;

    // Fade out all existing layers
    layersRef.current.forEach((layer) => {
      layer.gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 2);
      setTimeout(() => {
        layer.oscillators.forEach(o => { try { o.stop(); } catch {} });
        layer.sourceNodes.forEach(s => { try { s.stop(); } catch {} });
        layer.gainNode.disconnect();
      }, 2500);
    });
    layersRef.current.clear();

    // Build new layers based on mood ambience
    const createLayer = (id: string): AudioLayer => {
      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(0, ctx.currentTime);
      gainNode.connect(master);
      const layer: AudioLayer = { gainNode, sourceNodes: [], oscillators: [] };
      layersRef.current.set(id, layer);
      return layer;
    };

    // === Rain layer ===
    if (ambience === 'rain') {
      const layer = createLayer('rain');
      const rainBuf = createRainBuffer(ctx, 4);
      const src = ctx.createBufferSource();
      src.buffer = rainBuf;
      src.loop = true;

      // Low-pass filter for warmth
      const lpf = ctx.createBiquadFilter();
      lpf.type = 'lowpass';
      lpf.frequency.setValueAtTime(2000, ctx.currentTime);

      src.connect(lpf);
      lpf.connect(layer.gainNode);
      src.start();
      layer.sourceNodes.push(src);

      // Fade in
      layer.gainNode.gain.linearRampToValueAtTime(1.2, ctx.currentTime + 3);

      // Subtle deep rumble (distant thunder ambience)
      const rumble = ctx.createOscillator();
      rumble.type = 'sine';
      rumble.frequency.setValueAtTime(40, ctx.currentTime);
      const rumbleGain = ctx.createGain();
      rumbleGain.gain.setValueAtTime(0.06, ctx.currentTime);
      rumble.connect(rumbleGain);
      rumbleGain.connect(layer.gainNode);
      rumble.start();
      layer.oscillators.push(rumble);
    }

    // === Fireplace layer ===
    if (ambience === 'fireplace') {
      const layer = createLayer('fireplace');
      const noiseBuf = createNoiseBuffer(ctx, 3, 'brown');
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      src.loop = true;

      const bpf = ctx.createBiquadFilter();
      bpf.type = 'bandpass';
      bpf.frequency.setValueAtTime(400, ctx.currentTime);
      bpf.Q.setValueAtTime(0.5, ctx.currentTime);

      src.connect(bpf);
      bpf.connect(layer.gainNode);
      src.start();
      layer.sourceNodes.push(src);
      layer.gainNode.gain.linearRampToValueAtTime(0.9, ctx.currentTime + 3);

      // Crackle effect
      const crackleBuf = createNoiseBuffer(ctx, 2, 'white');
      const crackleSrc = ctx.createBufferSource();
      crackleSrc.buffer = crackleBuf;
      crackleSrc.loop = true;
      const crackleGain = ctx.createGain();
      crackleGain.gain.setValueAtTime(0.05, ctx.currentTime);
      const hpf = ctx.createBiquadFilter();
      hpf.type = 'highpass';
      hpf.frequency.setValueAtTime(4000, ctx.currentTime);
      crackleSrc.connect(hpf);
      hpf.connect(crackleGain);
      crackleGain.connect(layer.gainNode);
      crackleSrc.start();
      layer.sourceNodes.push(crackleSrc);
    }

    // === Piano-like pad (emotional/missing-you) ===
    if (ambience === 'piano') {
      const layer = createLayer('piano');
      // Create a soft pad from harmonics
      const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);

        const oscGain = ctx.createGain();
        oscGain.gain.setValueAtTime(0, ctx.currentTime);
        // Gentle swell
        oscGain.gain.linearRampToValueAtTime(0.04 / (i + 1), ctx.currentTime + 4 + i);

        // Slow tremolo
        const lfo = ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(0.1 + i * 0.05, ctx.currentTime);
        const lfoGain = ctx.createGain();
        lfoGain.gain.setValueAtTime(0.012, ctx.currentTime);
        lfo.connect(lfoGain);
        lfoGain.connect(oscGain.gain);
        lfo.start();
        layer.oscillators.push(lfo);

        osc.connect(oscGain);
        oscGain.connect(layer.gainNode);
        osc.start();
        layer.oscillators.push(osc);
      });
      layer.gainNode.gain.linearRampToValueAtTime(1.0, ctx.currentTime + 3);
    }

    // === Wind layer ===
    if (ambience === 'wind') {
      const layer = createLayer('wind');
      const noiseBuf = createNoiseBuffer(ctx, 4, 'pink');
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      src.loop = true;

      const lpf = ctx.createBiquadFilter();
      lpf.type = 'lowpass';
      lpf.frequency.setValueAtTime(800, ctx.currentTime);

      // Modulate filter for wind gusts
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.15, ctx.currentTime);
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(400, ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(lpf.frequency);
      lfo.start();
      layer.oscillators.push(lfo);

      src.connect(lpf);
      lpf.connect(layer.gainNode);
      src.start();
      layer.sourceNodes.push(src);
      layer.gainNode.gain.linearRampToValueAtTime(0.6, ctx.currentTime + 3);
    }

    // === Café ambience ===
    if (ambience === 'cafe') {
      const layer = createLayer('cafe');
      const noiseBuf = createNoiseBuffer(ctx, 3, 'pink');
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      src.loop = true;

      const bpf = ctx.createBiquadFilter();
      bpf.type = 'bandpass';
      bpf.frequency.setValueAtTime(1200, ctx.currentTime);
      bpf.Q.setValueAtTime(0.3, ctx.currentTime);

      src.connect(bpf);
      bpf.connect(layer.gainNode);
      src.start();
      layer.sourceNodes.push(src);
      layer.gainNode.gain.linearRampToValueAtTime(0.35, ctx.currentTime + 3);
    }

    // === Vinyl crackle ===
    if (ambience === 'vinyl') {
      const layer = createLayer('vinyl');
      const noiseBuf = createNoiseBuffer(ctx, 2, 'white');
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      src.loop = true;

      const hpf = ctx.createBiquadFilter();
      hpf.type = 'highpass';
      hpf.frequency.setValueAtTime(5000, ctx.currentTime);

      const lpf = ctx.createBiquadFilter();
      lpf.type = 'lowpass';
      lpf.frequency.setValueAtTime(12000, ctx.currentTime);

      src.connect(hpf);
      hpf.connect(lpf);
      lpf.connect(layer.gainNode);
      src.start();
      layer.sourceNodes.push(src);
      layer.gainNode.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 2);

      // Warm drone underneath
      const drone = ctx.createOscillator();
      drone.type = 'sine';
      drone.frequency.setValueAtTime(110, ctx.currentTime);
      const droneGain = ctx.createGain();
      droneGain.gain.setValueAtTime(0.05, ctx.currentTime);
      drone.connect(droneGain);
      droneGain.connect(layer.gainNode);
      drone.start();
      layer.oscillators.push(drone);
    }

    // === Room tone (always present, very subtle) ===
    const roomLayer = createLayer('room-tone');
    const roomBuf = createNoiseBuffer(ctx, 3, 'brown');
    const roomSrc = ctx.createBufferSource();
    roomSrc.buffer = roomBuf;
    roomSrc.loop = true;
    const roomLpf = ctx.createBiquadFilter();
    roomLpf.type = 'lowpass';
    roomLpf.frequency.setValueAtTime(200, ctx.currentTime);
    roomSrc.connect(roomLpf);
    roomLpf.connect(roomLayer.gainNode);
    roomSrc.start();
    roomLayer.sourceNodes.push(roomSrc);
    roomLayer.gainNode.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 2);

    return () => {
      // cleanup handled by mood change
    };
  }, [mood, isPlaying, config.ambience]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      layersRef.current.forEach((layer) => {
        layer.oscillators.forEach(o => { try { o.stop(); } catch {} });
        layer.sourceNodes.forEach(s => { try { s.stop(); } catch {} });
      });
      ctxRef.current?.close();
    };
  }, []);

  const togglePlay = () => {
    if (!activated) {
      initAudio();
      return;
    }
    if (isPlaying) {
      ctxRef.current?.suspend();
      setIsPlaying(false);
    } else {
      ctxRef.current?.resume();
      setIsPlaying(true);
    }
  };

  return (
    <>
      {/* Audio activation button */}
      <motion.div
        className="fixed bottom-4 sm:bottom-6 left-3 sm:left-6 z-40"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 3, duration: 1 }}
      >
        <motion.button
          onClick={() => {
            if (!activated) {
              togglePlay();
            } else {
              if (showControls) {
                togglePlay();
              }
              setShowControls(!showControls);
            }
          }}
          className="w-10 h-10 rounded-full glass flex items-center justify-center text-white/40 hover:text-white/70 transition-colors duration-300"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          animate={isPlaying ? {
            boxShadow: [
              '0 0 10px rgba(184, 169, 201, 0.1)',
              '0 0 20px rgba(184, 169, 201, 0.2)',
              '0 0 10px rgba(184, 169, 201, 0.1)',
            ],
          } : {}}
          transition={isPlaying ? { duration: 3, repeat: Infinity } : {}}
          title={isPlaying ? 'Ambient sound playing' : 'Tap to enable ambient sound'}
        >
          {isPlaying ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M9 18V6l3 3 3-3v12" /><path d="M3 12h3m12 0h3" opacity="0.5" />
              <circle cx="12" cy="12" r="10" opacity="0.2" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M9 18V6l3 3 3-3v12" opacity="0.4" />
              <line x1="4" y1="4" x2="20" y2="20" opacity="0.6" />
              <circle cx="12" cy="12" r="10" opacity="0.2" />
            </svg>
          )}
        </motion.button>

        {/* Volume control — shows on tap (mobile) or hover (desktop) */}
        <AnimatePresence>
          {showControls && isPlaying && (
            <motion.div
              className="absolute bottom-14 left-0 glass-strong rounded-xl p-3 min-w-[130px]"
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
            >
              <p className="text-[9px] text-white/30 uppercase tracking-widest mb-2">ambience</p>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="w-full h-1.5 sm:h-1 appearance-none bg-white/10 rounded-full outline-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, rgba(184,169,201,0.5) ${volume * 100}%, rgba(255,255,255,0.1) ${volume * 100}%)`,
                }}
              />
              <div className="flex items-center justify-between mt-1.5">
                <p className="text-[8px] text-white/20">
                  {config.ambience}
                </p>
                <button
                  onClick={(e) => { e.stopPropagation(); togglePlay(); }}
                  className="text-[9px] text-white/30 hover:text-white/60"
                >
                  {isPlaying ? 'pause' : 'play'}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* First-visit audio prompt */}
      <AnimatePresence>
        {!activated && (
          <motion.div
            className="fixed bottom-16 sm:bottom-20 left-3 sm:left-6 z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 6, duration: 1 }}
          >
            <p className="text-[10px] text-white/25 font-light max-w-[120px]">
              ♪ tap for sound
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
