import { Player, Challenge, Submission, JudgeResult, RoomState, GameSettings } from '../../../shared/types.js';
import { getRandomChallenge } from './challenges.js';

export class GameRoom {
  id: string;
  code: string;
  hostId: string;
  players: Map<string, Player>;
  status: 'waiting' | 'active' | 'judging' | 'results';
  currentChallenge: Challenge | null;
  submissions: Map<string, Submission>;
  timeRemaining: number;
  timerInterval: NodeJS.Timeout | null;
  results: JudgeResult[] | null;
  settings: GameSettings;
  currentRound: number;
  totalRounds: number;

  constructor(id: string, code: string, hostId: string) {
    this.id = id;
    this.code = code;
    this.hostId = hostId;
    this.players = new Map();
    this.status = 'waiting';
    this.currentChallenge = null;
    this.submissions = new Map();
    this.timeRemaining = 90;
    this.timerInterval = null;
    this.results = null;
    this.settings = {
      difficulty: 'random',
      timeLimit: 90,
      rounds: 1
    };
    this.currentRound = 0;
    this.totalRounds = 1;
  }

  addPlayer(player: Player): void {
    this.players.set(player.id, player);
  }

  removePlayer(playerId: string): Player | undefined {
    const player = this.players.get(playerId);
    this.players.delete(playerId);

    // If host left, assign new host
    if (playerId === this.hostId && this.players.size > 0) {
      const newHost = this.players.values().next().value;
      if (newHost) {
        this.hostId = newHost.id;
        newHost.isHost = true;
      }
    }

    return player;
  }

  getPlayer(playerId: string): Player | undefined {
    return this.players.get(playerId);
  }

  updateSettings(settings: Partial<GameSettings>): void {
    this.settings = { ...this.settings, ...settings };
  }

  startGame(onTick: (time: number) => void, onTimeUp: () => void): Challenge {
    this.status = 'active';
    this.currentRound = 1;
    this.totalRounds = this.settings.rounds;
    this.submissions.clear();
    this.results = null;

    // Reset all player statuses
    this.players.forEach(player => {
      player.status = 'idle';
      player.isReady = false;
    });

    // Get a random challenge based on difficulty setting
    const difficulty = this.settings.difficulty === 'random' ? undefined : this.settings.difficulty;
    this.currentChallenge = getRandomChallenge(difficulty);
    this.timeRemaining = this.settings.timeLimit;

    this.startTimer(onTick, onTimeUp);

    return this.currentChallenge;
  }

  startNextRound(onTick: (time: number) => void, onTimeUp: () => void): Challenge | null {
    if (this.currentRound >= this.totalRounds) {
      return null;
    }

    this.currentRound++;
    this.status = 'active';
    this.submissions.clear();

    // Reset all player statuses
    this.players.forEach(player => {
      player.status = 'idle';
    });

    // Get a new random challenge
    const difficulty = this.settings.difficulty === 'random' ? undefined : this.settings.difficulty;
    this.currentChallenge = getRandomChallenge(difficulty);
    this.timeRemaining = this.settings.timeLimit;

    this.startTimer(onTick, onTimeUp);

    return this.currentChallenge;
  }

  private startTimer(onTick: (time: number) => void, onTimeUp: () => void): void {
    this.stopTimer();

    this.timerInterval = setInterval(() => {
      this.timeRemaining--;
      onTick(this.timeRemaining);

      if (this.timeRemaining <= 0) {
        this.stopTimer();
        onTimeUp();
      }
    }, 1000);
  }

  stopTimer(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  submitPrompt(playerId: string, prompt: string): boolean {
    if (this.status !== 'active') return false;
    if (this.submissions.has(playerId)) return false;

    this.submissions.set(playerId, {
      playerId,
      prompt,
      timestamp: Date.now()
    });

    const player = this.players.get(playerId);
    if (player) {
      player.status = 'submitted';
    }

    return true;
  }

  allPlayersSubmitted(): boolean {
    return this.submissions.size >= this.players.size;
  }

  setJudging(): void {
    this.status = 'judging';
    this.stopTimer();
  }

  setResults(results: JudgeResult[]): void {
    this.status = 'results';
    this.results = results;
  }

  returnToLobby(): void {
    this.status = 'waiting';
    this.currentChallenge = null;
    this.submissions.clear();
    this.results = null;
    this.currentRound = 0;
    this.stopTimer();

    // Reset all players
    this.players.forEach(player => {
      player.status = 'idle';
      player.isReady = false;
    });
  }

  hasEnoughPlayers(): boolean {
    return this.players.size >= 2;
  }

  isEmpty(): boolean {
    return this.players.size === 0;
  }

  toState(): RoomState {
    return {
      id: this.id,
      code: this.code,
      hostId: this.hostId,
      players: Array.from(this.players.values()),
      status: this.status,
      currentChallenge: this.currentChallenge,
      timeRemaining: this.timeRemaining,
      results: this.results,
      settings: this.settings
    };
  }
}
