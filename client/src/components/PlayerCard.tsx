import { motion } from 'framer-motion';
import type { Player } from '../../../shared/types';

interface PlayerCardProps {
  player: Player;
  isCurrentPlayer?: boolean;
  showStatus?: boolean;
}

export default function PlayerCard({
  player,
  isCurrentPlayer = false,
  showStatus = true
}: PlayerCardProps) {
  // Generate avatar color from name
  const getAvatarColor = (name: string) => {
    const colors = [
      'from-cyan-500 to-blue-500',
      'from-pink-500 to-rose-500',
      'from-purple-500 to-indigo-500',
      'from-green-500 to-emerald-500',
      'from-orange-500 to-amber-500',
      'from-red-500 to-pink-500',
    ];
    const index = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[index % colors.length];
  };

  const getInitials = (name: string) => {
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <motion.div
      layout
      className={`flex items-center gap-3 p-3 rounded-lg transition-all
        ${isCurrentPlayer ? 'bg-cyber-cyan/10 border border-cyber-cyan/30' : 'bg-surface/50'}
      `}
    >
      {/* Avatar */}
      <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${getAvatarColor(player.name)}
                      flex items-center justify-center text-white font-bold text-sm`}>
        {getInitials(player.name)}
      </div>

      {/* Player Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className={`font-medium truncate
            ${isCurrentPlayer ? 'text-cyber-cyan' : 'text-white'}
          `}>
            {player.name}
          </span>
          {player.isHost && (
            <motion.span
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              title="Host"
            >
              👑
            </motion.span>
          )}
          {isCurrentPlayer && (
            <span className="text-xs text-text-muted">(You)</span>
          )}
        </div>
      </div>

      {/* Ready Status */}
      {showStatus && (
        <div className="flex items-center">
          {player.isHost ? (
            <span className="text-xs text-cyber-cyan">Host</span>
          ) : player.isReady ? (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="flex items-center gap-1"
            >
              <motion.span
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
                className="w-3 h-3 bg-neon-green rounded-full"
              />
              <span className="text-xs text-neon-green">Ready</span>
            </motion.div>
          ) : (
            <div className="flex items-center gap-1">
              <span className="w-3 h-3 bg-text-muted rounded-full" />
              <span className="text-xs text-text-muted">Waiting</span>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}
