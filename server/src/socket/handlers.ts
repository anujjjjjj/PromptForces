import { Server, Socket } from 'socket.io';
import { roomManager } from '../game/RoomManager.js';
import { judgePrompts } from '../services/aiJudge.js';
import { ServerToClientEvents, ClientToServerEvents, GameSettings } from '../../../shared/types.js';

type TypedSocket = Socket<ClientToServerEvents, ServerToClientEvents>;
type TypedServer = Server<ClientToServerEvents, ServerToClientEvents>;

export function setupSocketHandlers(io: TypedServer): void {
  io.on('connection', (socket: TypedSocket) => {
    console.log(`Player connected: ${socket.id}`);

    // Create Room
    socket.on('create-room', ({ playerName }) => {
      try {
        // Leave any existing room first
        const existingRoom = roomManager.getPlayerRoom(socket.id);
        if (existingRoom) {
          socket.leave(existingRoom.id);
          roomManager.leaveRoom(socket.id);
        }

        const room = roomManager.createRoom(socket.id, playerName);
        socket.join(room.id);

        socket.emit('room-created', {
          roomId: room.id,
          roomCode: room.code
        });

        socket.emit('room-joined', { room: room.toState() });
      } catch (error) {
        console.error('Error creating room:', error);
        socket.emit('error', { message: 'Failed to create room' });
      }
    });

    // Join Room
    socket.on('join-room', ({ roomCode, playerName }) => {
      try {
        // Leave any existing room first
        const existingRoom = roomManager.getPlayerRoom(socket.id);
        if (existingRoom) {
          socket.leave(existingRoom.id);
          const result = roomManager.leaveRoom(socket.id);
          if (result && !result.room.isEmpty()) {
            io.to(result.room.id).emit('player-left', {
              playerId: socket.id,
              players: Array.from(result.room.players.values())
            });
          }
        }

        const room = roomManager.joinRoom(roomCode, socket.id, playerName);

        if (!room) {
          socket.emit('error', { message: 'Room not found or game already in progress' });
          return;
        }

        socket.join(room.id);
        socket.emit('room-joined', { room: room.toState() });

        // Notify other players
        const player = room.getPlayer(socket.id);
        if (player) {
          socket.to(room.id).emit('player-joined', {
            player,
            players: Array.from(room.players.values())
          });
        }
      } catch (error) {
        console.error('Error joining room:', error);
        socket.emit('error', { message: 'Failed to join room' });
      }
    });

    // Toggle Ready
    socket.on('toggle-ready', () => {
      try {
        const room = roomManager.getPlayerRoom(socket.id);
        if (!room) return;

        const player = room.getPlayer(socket.id);
        if (!player || player.isHost) return; // Host is always ready

        player.isReady = !player.isReady;

        io.to(room.id).emit('player-ready', {
          playerId: socket.id,
          isReady: player.isReady
        });
      } catch (error) {
        console.error('Error toggling ready:', error);
      }
    });

    // Update Settings
    socket.on('update-settings', ({ settings }) => {
      try {
        const room = roomManager.getPlayerRoom(socket.id);
        if (!room) return;

        // Only host can update settings
        if (room.hostId !== socket.id) return;

        room.updateSettings(settings);

        io.to(room.id).emit('settings-updated', { settings: room.settings });
      } catch (error) {
        console.error('Error updating settings:', error);
      }
    });

    // Start Game
    socket.on('start-game', () => {
      try {
        const room = roomManager.getPlayerRoom(socket.id);
        if (!room) {
          socket.emit('error', { message: 'Room not found' });
          return;
        }

        // Only host can start
        if (room.hostId !== socket.id) {
          socket.emit('error', { message: 'Only the host can start the game' });
          return;
        }

        // Need at least 2 players
        if (!room.hasEnoughPlayers()) {
          socket.emit('error', { message: 'Need at least 2 players to start' });
          return;
        }

        const onTick = (timeRemaining: number) => {
          io.to(room.id).emit('timer-tick', { timeRemaining });
        };

        const onTimeUp = async () => {
          await handleTimeUp(io, room.id);
        };

        const challenge = room.startGame(onTick, onTimeUp);

        io.to(room.id).emit('game-started', {
          challenge,
          timeLimit: room.settings.timeLimit
        });
      } catch (error) {
        console.error('Error starting game:', error);
        socket.emit('error', { message: 'Failed to start game' });
      }
    });

    // Submit Prompt
    socket.on('submit-prompt', ({ prompt }) => {
      try {
        const room = roomManager.getPlayerRoom(socket.id);
        if (!room) return;

        const success = room.submitPrompt(socket.id, prompt);
        if (success) {
          io.to(room.id).emit('submission-received', { playerId: socket.id });

          // Check if all players submitted
          if (room.allPlayersSubmitted()) {
            room.stopTimer();
            handleTimeUp(io, room.id);
          }
        }
      } catch (error) {
        console.error('Error submitting prompt:', error);
        socket.emit('error', { message: 'Failed to submit prompt' });
      }
    });

    // Update player status (typing, etc.)
    socket.on('update-status', ({ status }) => {
      try {
        const room = roomManager.getPlayerRoom(socket.id);
        if (!room) return;

        const player = room.getPlayer(socket.id);
        if (player && player.status !== 'submitted') {
          player.status = status;
          socket.to(room.id).emit('player-status', { playerId: socket.id, status });
        }
      } catch (error) {
        console.error('Error updating status:', error);
      }
    });

    // Next Round
    socket.on('next-round', () => {
      try {
        const room = roomManager.getPlayerRoom(socket.id);
        if (!room) return;

        // Only host can start next round
        if (room.hostId !== socket.id) return;

        const onTick = (timeRemaining: number) => {
          io.to(room.id).emit('timer-tick', { timeRemaining });
        };

        const onTimeUp = async () => {
          await handleTimeUp(io, room.id);
        };

        const challenge = room.startNextRound(onTick, onTimeUp);
        if (challenge) {
          io.to(room.id).emit('next-round', {
            challenge,
            timeLimit: room.settings.timeLimit,
            round: room.currentRound
          });
        } else {
          // No more rounds, end game
          io.to(room.id).emit('game-ended');
        }
      } catch (error) {
        console.error('Error starting next round:', error);
      }
    });

    // Return to Lobby
    socket.on('return-to-lobby', () => {
      try {
        const room = roomManager.getPlayerRoom(socket.id);
        if (!room) return;

        // Only host can return to lobby
        if (room.hostId !== socket.id) return;

        room.returnToLobby();
        io.to(room.id).emit('room-joined', { room: room.toState() });
      } catch (error) {
        console.error('Error returning to lobby:', error);
      }
    });

    // Leave Room
    socket.on('leave-room', () => {
      handlePlayerLeave(io, socket);
    });

    // Disconnect
    socket.on('disconnect', () => {
      console.log(`Player disconnected: ${socket.id}`);
      handlePlayerLeave(io, socket);
    });
  });
}

function handlePlayerLeave(io: TypedServer, socket: TypedSocket): void {
  try {
    const result = roomManager.leaveRoom(socket.id);
    if (!result) return;

    socket.leave(result.room.id);

    if (!result.room.isEmpty()) {
      io.to(result.room.id).emit('player-left', {
        playerId: socket.id,
        players: Array.from(result.room.players.values())
      });

      if (result.newHostId) {
        io.to(result.room.id).emit('host-changed', { newHostId: result.newHostId });
      }
    }
  } catch (error) {
    console.error('Error handling player leave:', error);
  }
}

async function handleTimeUp(io: TypedServer, roomId: string): Promise<void> {
  const room = roomManager.getRoom(roomId);
  if (!room || room.status !== 'active') return;

  room.setJudging();
  io.to(roomId).emit('judging-started');

  try {
    // Judge all submissions
    const results = await judgePrompts(
      room.currentChallenge!,
      room.submissions,
      room.players
    );

    room.setResults(results);
    io.to(roomId).emit('results-ready', { results });
  } catch (error) {
    console.error('Error judging prompts:', error);
    // Send empty results on error
    room.setResults([]);
    io.to(roomId).emit('results-ready', { results: [] });
  }
}
