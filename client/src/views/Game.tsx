import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import GlassPanel from '../components/GlassPanel';
import Timer from '../components/Timer';
import ChallengeCard from '../components/ChallengeCard';

export default function Game() {
  const {
    room,
    playerId,
    challenge,
    timeRemaining,
    hasSubmitted,
    submitPrompt,
    updateStatus,
    currentRound
  } = useGame();

  const [prompt, setPrompt] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lastStatusRef = useRef<'idle' | 'typing'>('idle');

  // Focus textarea on mount
  useEffect(() => {
    if (textareaRef.current && !hasSubmitted) {
      textareaRef.current.focus();
    }
  }, [hasSubmitted]);

  // Update typing status
  useEffect(() => {
    if (hasSubmitted) return;

    const newStatus = prompt.length > 0 ? 'typing' : 'idle';
    if (newStatus !== lastStatusRef.current) {
      lastStatusRef.current = newStatus;
      updateStatus(newStatus);
    }
  }, [prompt, hasSubmitted, updateStatus]);

  const handleSubmit = () => {
    if (prompt.trim() && !hasSubmitted) {
      submitPrompt(prompt.trim());
    }
  };

  if (!room || !challenge) return null;

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'text-neon-green border-neon-green';
      case 'medium': return 'text-bright-yellow border-bright-yellow';
      case 'hard': return 'text-hot-pink border-hot-pink';
      case 'nightmare': return 'text-purple-500 border-purple-500';
      default: return 'text-white border-white';
    }
  };

  const getPlayerStatusIcon = (status: string) => {
    switch (status) {
      case 'idle': return { icon: '⏳', color: 'text-text-muted', label: 'Thinking' };
      case 'typing': return { icon: '✍️', color: 'text-bright-yellow', label: 'Typing' };
      case 'submitted': return { icon: '✅', color: 'text-neon-green', label: 'Submitted' };
      default: return { icon: '⏳', color: 'text-text-muted', label: 'Waiting' };
    }
  };

  return (
    <div className="min-h-screen p-4 flex flex-col">
      {/* Top Bar */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-4"
      >
        {/* Round Indicator */}
        <div className="text-text-secondary">
          Round <span className="text-white font-bold">{currentRound}</span>
          <span className="text-text-muted"> / {room.settings.rounds}</span>
        </div>

        {/* Timer */}
        <Timer seconds={timeRemaining} />

        {/* Difficulty Badge */}
        <div className={`px-4 py-1 border rounded-full text-sm font-medium capitalize
                        ${getDifficultyColor(challenge.difficulty)}`}>
          {challenge.difficulty}
        </div>
      </motion.div>

      <div className="flex-1 flex flex-col lg:flex-row gap-4">
        {/* Main Content */}
        <div className="flex-1 flex flex-col gap-4">
          {/* Challenge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
          >
            <ChallengeCard challenge={challenge} />
          </motion.div>

          {/* Prompt Input */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex-1 min-h-[300px]"
          >
            <GlassPanel className={`h-full p-4 flex flex-col transition-all duration-300
              ${hasSubmitted
                ? 'border-neon-green/50 bg-neon-green/5'
                : 'focus-within:border-cyber-cyan/50 focus-within:shadow-lg focus-within:shadow-cyber-cyan/10'
              }`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-text-secondary text-sm">Your Prompt</span>
                <span className={`text-sm ${prompt.length > 2000 ? 'text-hot-pink' : 'text-text-muted'}`}>
                  {prompt.length} / 2000
                </span>
              </div>

              {hasSubmitted ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 200 }}
                    className="text-6xl mb-4"
                  >
                    ✅
                  </motion.div>
                  <p className="text-neon-green font-bold text-xl mb-2">Prompt Submitted!</p>
                  <p className="text-text-secondary">Waiting for other players...</p>
                </div>
              ) : (
                <>
                  <textarea
                    ref={textareaRef}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Write your prompt here..."
                    maxLength={2000}
                    className="flex-1 w-full bg-transparent border-none outline-none resize-none
                             font-mono text-white placeholder-text-muted"
                  />

                  <motion.button
                    onClick={handleSubmit}
                    disabled={!prompt.trim()}
                    whileHover={prompt.trim() ? { scale: 1.02 } : {}}
                    whileTap={prompt.trim() ? { scale: 0.98 } : {}}
                    className={`w-full py-4 rounded-lg font-bold text-lg transition-all
                      ${prompt.trim()
                        ? 'btn-primary'
                        : 'bg-surface border border-white/20 text-text-muted cursor-not-allowed'
                      }`}
                  >
                    Submit Prompt
                  </motion.button>
                </>
              )}
            </GlassPanel>
          </motion.div>
        </div>

        {/* Players Sidebar */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:w-64"
        >
          <GlassPanel className="p-4">
            <div className="flex items-center justify-between mb-4">
              <span className="text-text-secondary text-sm">Players</span>
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                <span className="text-xs text-red-400">LIVE</span>
              </div>
            </div>

            <div className="space-y-2">
              {room.players.map((player) => {
                const statusInfo = getPlayerStatusIcon(player.status);
                return (
                  <motion.div
                    key={player.id}
                    layout
                    className={`flex items-center gap-3 p-2 rounded-lg transition-all
                      ${player.id === playerId ? 'bg-white/5' : ''}
                      ${player.status === 'submitted' ? 'opacity-100' : 'opacity-80'}
                    `}
                  >
                    <span className={`text-lg ${statusInfo.color}`}>
                      {statusInfo.icon}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium truncate
                        ${player.id === playerId ? 'text-cyber-cyan' : 'text-white'}
                      `}>
                        {player.name}
                        {player.isHost && ' 👑'}
                      </p>
                      <p className={`text-xs ${statusInfo.color}`}>
                        {statusInfo.label}
                        {player.status === 'typing' && (
                          <span className="typing-indicator ml-1">
                            <span>.</span><span>.</span><span>.</span>
                          </span>
                        )}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </GlassPanel>
        </motion.div>
      </div>
    </div>
  );
}
