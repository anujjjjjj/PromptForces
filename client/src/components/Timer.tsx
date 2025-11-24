import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface TimerProps {
  seconds: number;
}

export default function Timer({ seconds }: TimerProps) {
  const [prevSeconds, setPrevSeconds] = useState(seconds);

  useEffect(() => {
    setPrevSeconds(seconds);
  }, [seconds]);

  const getTimerColor = () => {
    if (seconds <= 10) return 'text-hot-pink';
    if (seconds <= 30) return 'text-bright-yellow';
    return 'text-cyber-cyan';
  };

  const getGlowColor = () => {
    if (seconds <= 10) return 'shadow-hot-pink/50';
    if (seconds <= 30) return 'shadow-bright-yellow/50';
    return 'shadow-cyber-cyan/50';
  };

  const getBgColor = () => {
    if (seconds <= 10) return 'bg-hot-pink/20';
    if (seconds <= 30) return 'bg-bright-yellow/20';
    return 'bg-cyber-cyan/20';
  };

  const formatTime = (s: number) => {
    const minutes = Math.floor(s / 60);
    const secs = s % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const shouldPulse = seconds <= 10;
  const didChange = prevSeconds !== seconds;

  return (
    <motion.div
      className={`
        px-6 py-3 rounded-xl font-display text-3xl md:text-4xl font-bold
        ${getTimerColor()} ${getBgColor()}
        shadow-lg ${getGlowColor()}
        transition-colors duration-300
      `}
      animate={shouldPulse ? {
        scale: [1, 1.05, 1],
        boxShadow: seconds <= 10
          ? ['0 0 20px rgba(255, 46, 151, 0.3)', '0 0 40px rgba(255, 46, 151, 0.6)', '0 0 20px rgba(255, 46, 151, 0.3)']
          : undefined
      } : undefined}
      transition={{ duration: 0.5, repeat: shouldPulse ? Infinity : 0 }}
    >
      <motion.span
        key={seconds}
        initial={didChange ? { y: -10, opacity: 0 } : false}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.2 }}
      >
        {formatTime(seconds)}
      </motion.span>
    </motion.div>
  );
}
