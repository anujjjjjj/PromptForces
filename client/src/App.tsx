import { AnimatePresence, motion } from 'framer-motion';
import { GameProvider, useGame } from './context/GameContext';
import { ThemeProvider } from './context/ThemeContext';
import Landing from './views/Landing';
import Home from './views/Home';
import Lobby from './views/Lobby';
import Game from './views/Game';
import Judging from './views/Judging';
import Results from './views/Results';

function GameViews() {
  const { currentView, error, clearError, connected, navigateToHome } = useGame();

  return (
    <div className="min-h-screen bg-white dark:bg-deep-navy transition-colors duration-300">
      {/* Connection status indicator - only show on game views */}
      {!connected && currentView !== 'landing' && (
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-6 py-3 bg-hot-pink/90
                     rounded-lg text-white font-semibold shadow-lg"
        >
          Connecting to server...
        </motion.div>
      )}

      {/* Error toast */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-6 py-3 bg-hot-pink/90
                       rounded-lg text-white font-semibold shadow-lg cursor-pointer"
            onClick={clearError}
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main view transitions */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentView}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {currentView === 'landing' && <Landing onGetStarted={navigateToHome} />}
          {currentView === 'home' && <Home />}
          {currentView === 'lobby' && <Lobby />}
          {currentView === 'game' && <Game />}
          {currentView === 'judging' && <Judging />}
          {currentView === 'results' && <Results />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <GameProvider>
        <GameViews />
      </GameProvider>
    </ThemeProvider>
  );
}
