import { motion } from 'framer-motion';

interface ScoreBarProps {
  label: string;
  score: number;
  maxScore: number;
  color: string;
}

export default function ScoreBar({ label, score, maxScore, color }: ScoreBarProps) {
  const percentage = (score / maxScore) * 100;

  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-text-secondary">{label}</span>
        <span className="text-white font-medium">
          {score}/{maxScore}
        </span>
      </div>
      <div className="h-2 bg-surface rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, ease: 'easeOut', delay: 0.2 }}
          className={`h-full ${color} rounded-full`}
        />
      </div>
    </div>
  );
}
