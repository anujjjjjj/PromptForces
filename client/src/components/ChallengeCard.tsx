import { motion } from 'framer-motion';
import type { Challenge } from '../../../shared/types';
import GlassPanel from './GlassPanel';

interface ChallengeCardProps {
  challenge: Challenge;
}

export default function ChallengeCard({ challenge }: ChallengeCardProps) {
  const getDifficultyGlow = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'shadow-neon-green/20';
      case 'medium': return 'shadow-bright-yellow/20';
      case 'hard': return 'shadow-hot-pink/20';
      case 'nightmare': return 'shadow-purple-500/20';
      default: return '';
    }
  };

  return (
    <GlassPanel className={`p-6 shadow-lg ${getDifficultyGlow(challenge.difficulty)}`}>
      {/* Title */}
      <motion.h2
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="font-display text-xl md:text-2xl gradient-text mb-4"
      >
        {challenge.title}
      </motion.h2>

      {/* Description */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="text-white text-lg mb-4"
      >
        {challenge.description}
      </motion.p>

      {/* Success Criteria */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="bg-surface/50 rounded-lg p-4"
      >
        <div className="flex items-center gap-2 mb-2">
          <span className="text-cyber-cyan">✓</span>
          <span className="text-sm font-semibold text-text-secondary uppercase tracking-wide">
            Success Criteria
          </span>
        </div>
        <p className="text-text-secondary text-sm">
          {challenge.successCriteria}
        </p>
      </motion.div>
    </GlassPanel>
  );
}
