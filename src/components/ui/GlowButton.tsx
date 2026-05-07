'use client';
import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface GlowButtonProps {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function GlowButton({ children, onClick, className = '', size = 'md' }: GlowButtonProps) {
  const sizeClasses = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  };

  return (
    <motion.button
      onClick={onClick}
      className={`
        relative rounded-full glass
        font-light tracking-wider
        text-white/80 hover:text-white
        transition-all duration-500
        animate-pulse-glow
        ${sizeClasses[size]}
        ${className}
      `}
      whileHover={{ 
        scale: 1.05,
        boxShadow: '0 0 40px rgba(184, 169, 201, 0.3), 0 0 80px rgba(184, 169, 201, 0.1)',
      }}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.button>
  );
}
