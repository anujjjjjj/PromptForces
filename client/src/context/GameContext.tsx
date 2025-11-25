import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import type {
  RoomState,
  Player,
  Challenge,
  JudgeResult,
  GameSettings,
  ServerToClientEvents,
  ClientToServerEvents
} from '../../../shared/types';

type TypedSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

type GameView = 'landing' | 'home' | 'lobby' | 'game' | 'judging' | 'results';

interface GameContextType {
  socket: TypedSocket | null;
  connected: boolean;
  currentView: GameView;
  room: RoomState | null;
  playerId: string | null;
  playerName: string;
  challenge: Challenge | null;
  timeRemaining: number;
  results: JudgeResult[] | null;
  error: string | null;
  hasSubmitted: boolean;
  currentRound: number;

  setPlayerName: (name: string) => void;
  createRoom: () => void;
  joinRoom: (code: string) => void;
  toggleReady: () => void;
  updateSettings: (settings: Partial<GameSettings>) => void;
  startGame: () => void;
  submitPrompt: (prompt: string) => void;
  updateStatus: (status: Player['status']) => void;
  nextRound: () => void;
  returnToLobby: () => void;
  leaveRoom: () => void;
  clearError: () => void;
  navigateToHome: () => void;
}

const GameContext = createContext<GameContextType | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [socket, setSocket] = useState<TypedSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const [currentView, setCurrentView] = useState<GameView>('landing');
  const [room, setRoom] = useState<RoomState | null>(null);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [playerName, setPlayerName] = useState('');
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [timeRemaining, setTimeRemaining] = useState(90);
  const [results, setResults] = useState<JudgeResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [currentRound, setCurrentRound] = useState(1);

  // Initialize socket connection
  useEffect(() => {
    const newSocket: TypedSocket = io('http://localhost:3001', {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000
    });

    newSocket.on('connect', () => {
      console.log('Connected to server');
      setConnected(true);
      setPlayerId(newSocket.id || null);
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from server');
      setConnected(false);
    });

    // Room events
    newSocket.on('room-created', ({ roomCode }) => {
      console.log('Room created:', roomCode);
    });

    newSocket.on('room-joined', ({ room }) => {
      setRoom(room);
      setCurrentView('lobby');
      setChallenge(null);
      setResults(null);
      setHasSubmitted(false);
    });

    newSocket.on('player-joined', ({ players }) => {
      setRoom(prev => prev ? { ...prev, players } : null);
    });

    newSocket.on('player-left', ({ players }) => {
      setRoom(prev => prev ? { ...prev, players } : null);
    });

    newSocket.on('player-ready', ({ playerId: pid, isReady }) => {
      setRoom(prev => {
        if (!prev) return null;
        return {
          ...prev,
          players: prev.players.map(p =>
            p.id === pid ? { ...p, isReady } : p
          )
        };
      });
    });

    newSocket.on('player-status', ({ playerId: pid, status }) => {
      setRoom(prev => {
        if (!prev) return null;
        return {
          ...prev,
          players: prev.players.map(p =>
            p.id === pid ? { ...p, status } : p
          )
        };
      });
    });

    newSocket.on('settings-updated', ({ settings }) => {
      setRoom(prev => prev ? { ...prev, settings } : null);
    });

    newSocket.on('host-changed', ({ newHostId }) => {
      setRoom(prev => {
        if (!prev) return null;
        return {
          ...prev,
          hostId: newHostId,
          players: prev.players.map(p => ({
            ...p,
            isHost: p.id === newHostId
          }))
        };
      });
    });

    // Game events
    newSocket.on('game-started', ({ challenge, timeLimit }) => {
      setChallenge(challenge);
      setTimeRemaining(timeLimit);
      setCurrentView('game');
      setHasSubmitted(false);
      setResults(null);
      setCurrentRound(1);
    });

    newSocket.on('timer-tick', ({ timeRemaining }) => {
      setTimeRemaining(timeRemaining);
    });

    newSocket.on('submission-received', ({ playerId: pid }) => {
      setRoom(prev => {
        if (!prev) return null;
        return {
          ...prev,
          players: prev.players.map(p =>
            p.id === pid ? { ...p, status: 'submitted' } : p
          )
        };
      });
    });

    newSocket.on('judging-started', () => {
      setCurrentView('judging');
    });

    newSocket.on('results-ready', ({ results }) => {
      setResults(results);
      setCurrentView('results');
    });

    newSocket.on('next-round', ({ challenge, timeLimit, round }) => {
      setChallenge(challenge);
      setTimeRemaining(timeLimit);
      setCurrentView('game');
      setHasSubmitted(false);
      setCurrentRound(round);
    });

    newSocket.on('game-ended', () => {
      // Game ended, stay on results
    });

    newSocket.on('error', ({ message }) => {
      setError(message);
      setTimeout(() => setError(null), 5000);
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  const createRoom = useCallback(() => {
    if (socket && playerName.trim()) {
      socket.emit('create-room', { playerName: playerName.trim() });
    }
  }, [socket, playerName]);

  const joinRoom = useCallback((code: string) => {
    if (socket && playerName.trim() && code.trim()) {
      socket.emit('join-room', {
        roomCode: code.trim().toUpperCase(),
        playerName: playerName.trim()
      });
    }
  }, [socket, playerName]);

  const toggleReady = useCallback(() => {
    if (socket) {
      socket.emit('toggle-ready');
    }
  }, [socket]);

  const updateSettings = useCallback((settings: Partial<GameSettings>) => {
    if (socket) {
      socket.emit('update-settings', { settings });
    }
  }, [socket]);

  const startGame = useCallback(() => {
    if (socket) {
      socket.emit('start-game');
    }
  }, [socket]);

  const submitPrompt = useCallback((prompt: string) => {
    if (socket && !hasSubmitted) {
      socket.emit('submit-prompt', { prompt });
      setHasSubmitted(true);
    }
  }, [socket, hasSubmitted]);

  const updateStatus = useCallback((status: Player['status']) => {
    if (socket) {
      socket.emit('update-status', { status });
    }
  }, [socket]);

  const nextRound = useCallback(() => {
    if (socket) {
      socket.emit('next-round');
    }
  }, [socket]);

  const returnToLobby = useCallback(() => {
    if (socket) {
      socket.emit('return-to-lobby');
    }
  }, [socket]);

  const leaveRoom = useCallback(() => {
    if (socket) {
      socket.emit('leave-room');
      setRoom(null);
      setCurrentView('home');
      setChallenge(null);
      setResults(null);
      setHasSubmitted(false);
    }
  }, [socket]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const navigateToHome = useCallback(() => {
    setCurrentView('home');
  }, []);

  return (
    <GameContext.Provider value={{
      socket,
      connected,
      currentView,
      room,
      playerId,
      playerName,
      challenge,
      timeRemaining,
      results,
      error,
      hasSubmitted,
      currentRound,
      setPlayerName,
      createRoom,
      joinRoom,
      toggleReady,
      updateSettings,
      startGame,
      submitPrompt,
      updateStatus,
      nextRound,
      returnToLobby,
      leaveRoom,
      clearError,
      navigateToHome
    }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
