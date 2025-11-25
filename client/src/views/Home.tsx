import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import GlassPanel from '../components/GlassPanel';

export default function Home() {
  const { playerName, setPlayerName, createRoom, joinRoom, connected, leaveRoom } = useGame();
  const [roomCode, setRoomCode] = useState('');
  const [mode, setMode] = useState<'select' | 'create' | 'join'>('select');
  const [stats, setStats] = useState({ activeRooms: 0, totalPlayers: 0 });

  const handleBack = () => {
    leaveRoom();
  };

  // Fetch live stats
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('http://localhost:3001/stats');
        const data = await res.json();
        setStats(data);
      } catch {
        // Server might not be running
      }
    };

    fetchStats();
    const interval = setInterval(fetchStats, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleCreate = () => {
    if (playerName.trim() && connected) {
      createRoom();
    }
  };

  const handleJoin = () => {
    if (playerName.trim() && roomCode.trim() && connected) {
      joinRoom(roomCode);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden bg-white dark:bg-deep-navy">
      {/* Back button */}
      <motion.button
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={handleBack}
        className="fixed top-4 left-4 z-50 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-surface transition-colors group"
      >
        <svg className="w-6 h-6 text-gray-700 dark:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
      </motion.button>

      {/* Animated background particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-blue-500/30 dark:bg-cyber-cyan/30 rounded-full"
            initial={{
              x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1000),
              y: -10
            }}
            animate={{
              y: typeof window !== 'undefined' ? window.innerHeight + 10 : 1000,
              opacity: [0, 1, 0]
            }}
            transition={{
              duration: 10 + Math.random() * 10,
              repeat: Infinity,
              delay: Math.random() * 10,
              ease: 'linear'
            }}
          />
        ))}
      </div>

      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center mb-12"
      >
        <h1 className="font-display text-5xl md:text-7xl font-black mb-4 gradient-text">
          PROMPTFORCES
        </h1>
        <p className="text-gray-600 dark:text-text-secondary text-lg md:text-xl">
          Where prompts become legends
        </p>
      </motion.div>

      {/* Name Input */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
        className="w-full max-w-md mb-8"
      >
        <GlassPanel className="p-6">
          <label className="block text-sm text-gray-600 dark:text-text-secondary mb-2">Your Name</label>
          <input
            type="text"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder="Enter your name..."
            className="input-field font-mono text-lg"
            maxLength={20}
          />
        </GlassPanel>
      </motion.div>

      {/* Action Cards */}
      {mode === 'select' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-2xl"
        >
          {/* Create Room Card */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setMode('create')}
            disabled={!playerName.trim() || !connected}
            className="glass-panel-hover p-8 text-left disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 rounded-xl bg-blue-500/20 dark:bg-cyber-cyan/20 flex items-center justify-center
                            border border-blue-500/40 dark:border-cyber-cyan/40">
                <span className="text-3xl text-blue-600 dark:text-cyan-400">+</span>
              </div>
              <h2 className="font-display text-2xl text-blue-600 dark:text-cyber-cyan">Create Room</h2>
            </div>
            <p className="text-gray-600 dark:text-text-secondary">
              Start a new game and invite friends with a room code
            </p>
          </motion.button>

          {/* Join Room Card */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setMode('join')}
            disabled={!playerName.trim() || !connected}
            className="glass-panel-hover p-8 text-left disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 rounded-xl bg-pink-500/20 dark:bg-hot-pink/20 flex items-center justify-center
                            border border-pink-500/40 dark:border-hot-pink/40">
                <span className="text-3xl text-pink-600 dark:text-hot-pink">&#8594;</span>
              </div>
              <h2 className="font-display text-2xl text-pink-600 dark:text-hot-pink">Join Room</h2>
            </div>
            <p className="text-gray-600 dark:text-text-secondary">
              Enter a room code to join an existing game
            </p>
          </motion.button>
        </motion.div>
      )}

      {/* Create Room Form */}
      {mode === 'create' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <GlassPanel className="p-6">
            <h2 className="font-display text-2xl text-blue-600 dark:text-cyber-cyan mb-6 text-center">
              Create Room
            </h2>
            <p className="text-gray-600 dark:text-text-secondary text-center mb-6">
              Ready to host a game as <span className="text-gray-900 dark:text-white font-semibold">{playerName}</span>?
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => setMode('select')}
                className="btn-secondary flex-1"
              >
                Back
              </button>
              <button
                onClick={handleCreate}
                disabled={!connected}
                className="btn-primary flex-1"
              >
                Create
              </button>
            </div>
          </GlassPanel>
        </motion.div>
      )}

      {/* Join Room Form */}
      {mode === 'join' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <GlassPanel className="p-6">
            <h2 className="font-display text-2xl text-pink-600 dark:text-hot-pink mb-6 text-center">
              Join Room
            </h2>
            <input
              type="text"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              placeholder="Enter room code..."
              className="input-field font-mono text-2xl text-center tracking-widest mb-6"
              maxLength={6}
            />
            <div className="flex gap-4">
              <button
                onClick={() => setMode('select')}
                className="btn-secondary flex-1"
              >
                Back
              </button>
              <button
                onClick={handleJoin}
                disabled={!connected || !roomCode.trim()}
                className="btn-primary flex-1"
              >
                Join
              </button>
            </div>
          </GlassPanel>
        </motion.div>
      )}

      {/* Live Stats */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="fixed bottom-8 left-1/2 -translate-x-1/2 flex gap-8"
      >
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600 dark:text-cyber-cyan">{stats.activeRooms}</div>
          <div className="text-xs text-gray-500 dark:text-text-muted uppercase tracking-wider">Active Rooms</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-600 dark:text-neon-green">{stats.totalPlayers}</div>
          <div className="text-xs text-gray-500 dark:text-text-muted uppercase tracking-wider">Players Online</div>
        </div>
      </motion.div>
    </div>
  );
}
