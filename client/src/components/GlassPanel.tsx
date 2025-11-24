import { ReactNode } from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';

interface GlassPanelProps extends HTMLMotionProps<'div'> {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}

export default function GlassPanel({
  children,
  className = '',
  hover = false,
  ...props
}: GlassPanelProps) {
  return (
    <motion.div
      className={`
        bg-surface/70 backdrop-blur-md border border-white/10 rounded-xl
        ${hover ? 'hover:border-cyber-cyan/30 hover:bg-surface/80 transition-all duration-300' : ''}
        ${className}
      `}
      style={{
        boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37)'
      }}
      {...props}
    >
      {children}
    </motion.div>
  );
}
