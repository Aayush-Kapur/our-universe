'use client';
import { motion } from 'framer-motion';
import { futureMessages } from '@/lib/data';
import Modal from './ui/Modal';

interface FutureMessagesProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function FutureMessages({ isOpen, onClose }: FutureMessagesProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="text-center mb-6">
          <span className="text-3xl">🔮</span>
          <h2 className="text-xl font-serif text-white/90 mt-3 mb-1 text-glow">
            For Future You
          </h2>
          <p className="text-xs text-white/30">messages written across time</p>
        </div>

        <div className="space-y-4 max-h-[55vh] overflow-y-auto pr-1">
          {futureMessages.map((msg, i) => (
            <motion.div
              key={i}
              className="glass rounded-xl p-4 border-l-2 border-white/10"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * i, duration: 0.4 }}
              whileHover={{ x: 4, borderColor: 'rgba(184, 169, 201, 0.3)' }}
            >
              <h3 className="text-sm text-white/60 font-medium mb-2">{msg.title}</h3>
              <p className="text-sm text-white/50 font-light leading-relaxed font-serif italic">
                {msg.message}
              </p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </Modal>
  );
}
