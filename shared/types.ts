export interface Player {
  id: string;
  name: string;
  isHost: boolean;
  isReady: boolean;
  status: 'idle' | 'typing' | 'submitted';
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  successCriteria: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'nightmare';
}

export interface Submission {
  playerId: string;
  prompt: string;
  timestamp: number;
}

export interface JudgeResult {
  playerId: string;
  playerName: string;
  prompt: string;
  aiResponse: string;
  tokenCount: number;
  scores: {
    accuracy: number;
    creativity: number;
    efficiency: number;
    total: number;
  };
  feedback: string;
  rank: number;
}

export interface RoomState {
  id: string;
  code: string;
  hostId: string;
  players: Player[];
  status: 'waiting' | 'active' | 'judging' | 'results';
  currentChallenge: Challenge | null;
  timeRemaining: number;
  results: JudgeResult[] | null;
  settings: GameSettings;
}

export interface GameSettings {
  difficulty: 'easy' | 'medium' | 'hard' | 'nightmare' | 'random';
  timeLimit: 60 | 90 | 120;
  rounds: 1 | 3 | 5;
}

// Socket event types
export interface ServerToClientEvents {
  'room-created': (data: { roomId: string; roomCode: string }) => void;
  'room-joined': (data: { room: RoomState }) => void;
  'player-joined': (data: { player: Player; players: Player[] }) => void;
  'player-left': (data: { playerId: string; players: Player[] }) => void;
  'player-ready': (data: { playerId: string; isReady: boolean }) => void;
  'player-status': (data: { playerId: string; status: Player['status'] }) => void;
  'game-started': (data: { challenge: Challenge; timeLimit: number }) => void;
  'timer-tick': (data: { timeRemaining: number }) => void;
  'submission-received': (data: { playerId: string }) => void;
  'judging-started': () => void;
  'results-ready': (data: { results: JudgeResult[] }) => void;
  'settings-updated': (data: { settings: GameSettings }) => void;
  'next-round': (data: { challenge: Challenge; timeLimit: number; round: number }) => void;
  'game-ended': () => void;
  'error': (data: { message: string }) => void;
  'host-changed': (data: { newHostId: string }) => void;
}

export interface ClientToServerEvents {
  'create-room': (data: { playerName: string }) => void;
  'join-room': (data: { roomCode: string; playerName: string }) => void;
  'toggle-ready': () => void;
  'update-settings': (data: { settings: Partial<GameSettings> }) => void;
  'start-game': () => void;
  'submit-prompt': (data: { prompt: string }) => void;
  'update-status': (data: { status: Player['status'] }) => void;
  'next-round': () => void;
  'leave-room': () => void;
  'return-to-lobby': () => void;
}
