import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import GlassPanel from '../components/GlassPanel';

const judgingSteps = [
  { id: 1, text: 'Executing prompts...', delay: 0 },
  { id: 2, text: 'Analyzing responses...', delay: 2000 },
  { id: 3, text: 'Measuring creativity...', delay: 4000 },
  { id: 4, text: 'Calculating efficiency...', delay: 6000 },
  { id: 5, text: 'Generating feedback...', delay: 8000 },
];

const judgingQuotes = [
  "The AI judge is deep in thought...",
  "Analyzing prompt engineering mastery...",
  "Counting tokens with precision...",
  "Evaluating creative solutions...",
  "Comparing approaches...",
  "Almost there...",
];

export default function Judging() {
  const [activeStep, setActiveStep] = useState(0);
  const [currentQuote, setCurrentQuote] = useState(0);
  const [progress, setProgress] = useState(0);

  // Progress through steps
  useEffect(() => {
    const stepIntervals = judgingSteps.map((step, index) => {
      return setTimeout(() => {
        setActiveStep(index + 1);
      }, step.delay);
    });

    return () => stepIntervals.forEach(clearTimeout);
  }, []);

  // Progress bar animation
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => Math.min(prev + 1, 95));
    }, 200);

    return () => clearInterval(interval);
  }, []);

  // Rotate quotes
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentQuote(prev => (prev + 1) % judgingQuotes.length);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      {/* Background particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(30)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-cyber-cyan/50 rounded-full"
            initial={{
              x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1000),
              y: typeof window !== 'undefined' ? window.innerHeight : 1000
            }}
            animate={{
              y: -10,
              opacity: [0, 1, 0]
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
              ease: 'easeOut'
            }}
          />
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-lg"
      >
        <GlassPanel className="p-8 text-center">
          {/* Animated icon */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
            className="w-20 h-20 mx-auto mb-6 border-4 border-cyber-cyan border-t-transparent
                       rounded-full"
          />

          {/* Title */}
          <h1 className="font-display text-2xl md:text-3xl gradient-text mb-6">
            AI JUDGE ANALYZING
          </h1>

          {/* Progress bar */}
          <div className="relative h-3 bg-surface rounded-full overflow-hidden mb-8">
            <motion.div
              className="h-full bg-gradient-to-r from-cyber-cyan via-purple-500 to-hot-pink"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
              animate={{ x: ['-100%', '100%'] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
          </div>

          {/* Judging steps */}
          <div className="space-y-3 mb-8 text-left">
            {judgingSteps.map((step, index) => (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{
                  opacity: index < activeStep ? 1 : 0.3,
                  x: 0
                }}
                transition={{ delay: step.delay / 1000 }}
                className="flex items-center gap-3"
              >
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-sm
                  ${index < activeStep
                    ? 'bg-neon-green text-deep-navy'
                    : 'bg-surface border border-white/20 text-text-muted'
                  }`}>
                  {index < activeStep ? '✓' : index + 1}
                </span>
                <span className={index < activeStep ? 'text-white' : 'text-text-muted'}>
                  {step.text}
                </span>
              </motion.div>
            ))}
          </div>

          {/* Rotating quotes */}
          <div className="h-8">
            <AnimatePresence mode="wait">
              <motion.p
                key={currentQuote}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-text-secondary italic"
              >
                "{judgingQuotes[currentQuote]}"
              </motion.p>
            </AnimatePresence>
          </div>
        </GlassPanel>
      </motion.div>
    </div>
  );
}
