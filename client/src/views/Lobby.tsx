import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../context/GameContext';
import GlassPanel from '../components/GlassPanel';
import PlayerCard from '../components/PlayerCard';

export default function Lobby() {
  const {
    room,
    playerId,
    startGame,
    toggleReady,
    updateSettings,
    leaveRoom
  } = useGame();

  const [copied, setCopied] = useState(false);

  if (!room) return null;

  const isHost = room.hostId === playerId;
  const canStart = room.players.length >= 2 &&
    room.players.every(p => p.isHost || p.isReady);

  const copyRoomCode = async () => {
    try {
      await navigator.clipboard.writeText(room.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
    }
  };

  const difficultyOptions = ['easy', 'medium', 'hard', 'nightmare', 'random'] as const;
  const timeOptions = [60, 90, 120] as const;
  const roundOptions = [1, 3, 5] as const;

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Room Code Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <p className="text-text-secondary mb-2">Room Code</p>
          <motion.button
            onClick={copyRoomCode}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="font-display text-4xl md:text-6xl tracking-[0.3em] text-cyber-cyan
                       glow-text-cyan cursor-pointer hover:text-white transition-colors
                       flex items-center justify-center gap-4"
          >
            {room.code}
            <span className="text-lg text-text-secondary">
              {copied ? '✓' : '📋'}
            </span>
          </motion.button>
          <AnimatePresence>
            {copied && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-neon-green text-sm mt-2"
              >
                Copied to clipboard!
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Players List */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <GlassPanel className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-xl text-white">
                  Players ({room.players.length}/20)
                </h2>
                <div className="flex items-center gap-2 text-xs text-text-muted">
                  <span className="w-2 h-2 bg-neon-green rounded-full animate-pulse" />
                  LIVE
                </div>
              </div>

              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                <AnimatePresence>
                  {room.players.map((player, index) => (
                    <motion.div
                      key={player.id}
                      initial={{ opacity: 0, x: -30 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 30 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <PlayerCard
                        player={player}
                        isCurrentPlayer={player.id === playerId}
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              {/* Ready Toggle for non-hosts */}
              {!isHost && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={toggleReady}
                  className={`w-full mt-4 py-3 rounded-lg font-bold transition-all
                    ${room.players.find(p => p.id === playerId)?.isReady
                      ? 'bg-neon-green/20 border border-neon-green text-neon-green'
                      : 'bg-surface border border-white/20 text-white hover:border-neon-green'
                    }`}
                >
                  {room.players.find(p => p.id === playerId)?.isReady ? '✓ Ready' : 'Click when ready'}
                </motion.button>
              )}
            </GlassPanel>
          </motion.div>

          {/* Game Settings */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <GlassPanel className="p-6">
              <h2 className="font-display text-xl text-white mb-4">
                Game Settings
              </h2>

              {/* Difficulty */}
              <div className="mb-6">
                <label className="block text-sm text-text-secondary mb-2">Difficulty</label>
                <div className="flex flex-wrap gap-2">
                  {difficultyOptions.map(diff => (
                    <button
                      key={diff}
                      onClick={() => isHost && updateSettings({ difficulty: diff })}
                      disabled={!isHost}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize
                        ${room.settings.difficulty === diff
                          ? 'bg-cyber-cyan text-deep-navy'
                          : 'bg-surface border border-white/20 text-white hover:border-cyber-cyan'
                        }
                        ${!isHost ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}
                      `}
                    >
                      {diff}
                    </button>
                  ))}
                </div>
              </div>

              {/* Time Limit */}
              <div className="mb-6">
                <label className="block text-sm text-text-secondary mb-2">Time Limit</label>
                <div className="flex gap-2">
                  {timeOptions.map(time => (
                    <button
                      key={time}
                      onClick={() => isHost && updateSettings({ timeLimit: time })}
                      disabled={!isHost}
                      className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-all
                        ${room.settings.timeLimit === time
                          ? 'bg-cyber-cyan text-deep-navy'
                          : 'bg-surface border border-white/20 text-white hover:border-cyber-cyan'
                        }
                        ${!isHost ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}
                      `}
                    >
                      {time}s
                    </button>
                  ))}
                </div>
              </div>

              {/* Rounds */}
              <div className="mb-6">
                <label className="block text-sm text-text-secondary mb-2">Rounds</label>
                <div className="flex gap-2">
                  {roundOptions.map(rounds => (
                    <button
                      key={rounds}
                      onClick={() => isHost && updateSettings({ rounds })}
                      disabled={!isHost}
                      className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-all
                        ${room.settings.rounds === rounds
                          ? 'bg-cyber-cyan text-deep-navy'
                          : 'bg-surface border border-white/20 text-white hover:border-cyber-cyan'
                        }
                        ${!isHost ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}
                      `}
                    >
                      {rounds}
                    </button>
                  ))}
                </div>
              </div>

              {!isHost && (
                <p className="text-text-muted text-sm text-center">
                  Only the host can change settings
                </p>
              )}
            </GlassPanel>
          </motion.div>
        </div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8 flex flex-col md:flex-row gap-4 justify-center"
        >
          <button
            onClick={leaveRoom}
            className="btn-secondary"
          >
            Leave Room
          </button>

          {isHost && (
            <motion.button
              onClick={startGame}
              disabled={!canStart}
              whileHover={canStart ? { scale: 1.05 } : {}}
              whileTap={canStart ? { scale: 0.95 } : {}}
              className={`btn-primary px-12 py-4 text-lg
                ${!canStart ? 'opacity-50 cursor-not-allowed' : 'animate-pulse-glow'}
              `}
            >
              {room.players.length < 2
                ? 'Waiting for players...'
                : !canStart
                  ? 'Waiting for ready...'
                  : 'START GAME'
              }
            </motion.button>
          )}
        </motion.div>
      </div>
    </div>
  );
}
