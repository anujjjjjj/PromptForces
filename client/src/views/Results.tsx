import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { useGame } from '../context/GameContext';
import GlassPanel from '../components/GlassPanel';
import ScoreBar from '../components/ScoreBar';
import type { JudgeResult } from '../../../shared/types';

export default function Results() {
  const {
    room,
    playerId,
    results,
    currentRound,
    nextRound,
    returnToLobby
  } = useGame();

  const [expandedResult, setExpandedResult] = useState<string | null>(null);
  const [showPrompt, setShowPrompt] = useState<JudgeResult | null>(null);
  const [showResponse, setShowResponse] = useState<JudgeResult | null>(null);

  if (!room || !results) return null;

  const isHost = room.hostId === playerId;
  const hasMoreRounds = currentRound < room.settings.rounds;
  const winner = results[0];

  // Trigger confetti for winner
  useEffect(() => {
    if (winner) {
      const duration = 3000;
      const end = Date.now() + duration;

      const colors = ['#00f5ff', '#ffd700', '#ff2e97'];

      (function frame() {
        confetti({
          particleCount: 3,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors
        });
        confetti({
          particleCount: 3,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      })();
    }
  }, [winner]);

  const getMedalEmoji = (rank: number) => {
    switch (rank) {
      case 1: return '🥇';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return `#${rank}`;
    }
  };

  const toggleExpand = (playerId: string) => {
    setExpandedResult(expandedResult === playerId ? null : playerId);
  };

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center gap-3 mb-4">
            <span className="text-4xl">🏆</span>
            <h1 className="font-display text-3xl md:text-4xl gradient-text">
              ROUND {currentRound} RESULTS
            </h1>
          </div>
          {winner && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-xl text-text-secondary"
            >
              Winner: <span className="text-cyber-cyan font-bold">{winner.playerName}</span>
            </motion.p>
          )}
        </motion.div>

        {/* Results List */}
        <div className="space-y-4 mb-8">
          <AnimatePresence>
            {results.map((result, index) => {
              const isWinner = result.rank === 1;
              const isExpanded = expandedResult === result.playerId;
              const isCurrentPlayer = result.playerId === playerId;

              return (
                <motion.div
                  key={result.playerId}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <GlassPanel className={`overflow-hidden transition-all duration-300
                    ${isWinner ? 'border-2 border-cyber-cyan shadow-lg shadow-cyber-cyan/20' : ''}
                    ${isCurrentPlayer ? 'bg-white/5' : ''}
                  `}>
                    {/* Main row */}
                    <div
                      className="p-4 cursor-pointer"
                      onClick={() => toggleExpand(result.playerId)}
                    >
                      <div className="flex items-center gap-4">
                        {/* Rank */}
                        <div className={`text-3xl ${isWinner ? 'animate-bounce-in' : ''}`}>
                          {getMedalEmoji(result.rank)}
                        </div>

                        {/* Player info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className={`font-bold text-lg truncate
                              ${isCurrentPlayer ? 'text-cyber-cyan' : 'text-white'}
                            `}>
                              {result.playerName}
                              {isCurrentPlayer && ' (You)'}
                            </h3>
                          </div>
                          <p className="text-text-secondary text-sm truncate">
                            {result.feedback}
                          </p>
                        </div>

                        {/* Total score */}
                        <div className="text-right">
                          <div className={`text-3xl font-display font-bold
                            ${isWinner ? 'text-cyber-cyan glow-text-cyan' : 'text-white'}
                          `}>
                            {result.scores.total}
                          </div>
                          <div className="text-xs text-text-muted">points</div>
                        </div>

                        {/* Expand indicator */}
                        <motion.div
                          animate={{ rotate: isExpanded ? 180 : 0 }}
                          className="text-text-muted"
                        >
                          ▼
                        </motion.div>
                      </div>
                    </div>

                    {/* Expanded content */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-4 border-t border-white/10 pt-4">
                            {/* Score bars */}
                            <div className="space-y-3 mb-4">
                              <ScoreBar
                                label="Accuracy"
                                score={result.scores.accuracy}
                                maxScore={40}
                                color="bg-blue-500"
                              />
                              <ScoreBar
                                label="Creativity"
                                score={result.scores.creativity}
                                maxScore={30}
                                color="bg-purple-500"
                              />
                              <ScoreBar
                                label="Efficiency"
                                score={result.scores.efficiency}
                                maxScore={30}
                                color="bg-neon-green"
                              />
                            </div>

                            {/* Token count */}
                            <p className="text-text-muted text-sm mb-4">
                              Tokens used: {result.tokenCount}
                            </p>

                            {/* View buttons */}
                            <div className="flex gap-2">
                              <button
                                onClick={(e) => { e.stopPropagation(); setShowPrompt(result); }}
                                className="flex-1 py-2 px-4 bg-surface border border-white/20
                                         rounded-lg text-sm hover:border-cyber-cyan transition-colors"
                              >
                                View Prompt
                              </button>
                              <button
                                onClick={(e) => { e.stopPropagation(); setShowResponse(result); }}
                                className="flex-1 py-2 px-4 bg-surface border border-white/20
                                         rounded-lg text-sm hover:border-hot-pink transition-colors"
                              >
                                View AI Response
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </GlassPanel>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Action buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="flex flex-col md:flex-row gap-4 justify-center"
        >
          <button
            onClick={returnToLobby}
            className="btn-secondary"
          >
            Return to Lobby
          </button>

          {isHost && hasMoreRounds && (
            <button
              onClick={nextRound}
              className="btn-primary px-8"
            >
              Next Round ({currentRound + 1}/{room.settings.rounds})
            </button>
          )}
        </motion.div>
      </div>

      {/* Prompt Modal */}
      <AnimatePresence>
        {showPrompt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50"
            onClick={() => setShowPrompt(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="w-full max-w-2xl max-h-[80vh] overflow-auto"
              onClick={e => e.stopPropagation()}
            >
              <GlassPanel className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display text-xl text-cyber-cyan">
                    {showPrompt.playerName}'s Prompt
                  </h3>
                  <button
                    onClick={() => setShowPrompt(null)}
                    className="text-2xl text-text-muted hover:text-white"
                  >
                    ×
                  </button>
                </div>
                <pre className="font-mono text-sm whitespace-pre-wrap bg-surface p-4 rounded-lg">
                  {showPrompt.prompt}
                </pre>
              </GlassPanel>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Response Modal */}
      <AnimatePresence>
        {showResponse && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50"
            onClick={() => setShowResponse(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="w-full max-w-2xl max-h-[80vh] overflow-auto"
              onClick={e => e.stopPropagation()}
            >
              <GlassPanel className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display text-xl text-hot-pink">
                    AI Response
                  </h3>
                  <button
                    onClick={() => setShowResponse(null)}
                    className="text-2xl text-text-muted hover:text-white"
                  >
                    ×
                  </button>
                </div>
                <pre className="font-mono text-sm whitespace-pre-wrap bg-surface p-4 rounded-lg">
                  {showResponse.aiResponse}
                </pre>
              </GlassPanel>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
