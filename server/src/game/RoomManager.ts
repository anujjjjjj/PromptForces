import { GameRoom } from './GameRoom.js';
import { Player } from '../../../shared/types.js';

class RoomManager {
  private static instance: RoomManager;
  private rooms: Map<string, GameRoom>;
  private playerRooms: Map<string, string>; // playerId -> roomId

  private constructor() {
    this.rooms = new Map();
    this.playerRooms = new Map();
  }

  static getInstance(): RoomManager {
    if (!RoomManager.instance) {
      RoomManager.instance = new RoomManager();
    }
    return RoomManager.instance;
  }

  private generateRoomCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Removed confusing chars like O, 0, I, 1
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    // Ensure unique code
    if (this.getRoomByCode(code)) {
      return this.generateRoomCode();
    }

    return code;
  }

  private generateRoomId(): string {
    return `room_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  createRoom(hostId: string, hostName: string): GameRoom {
    const roomId = this.generateRoomId();
    const roomCode = this.generateRoomCode();

    const room = new GameRoom(roomId, roomCode, hostId);

    const host: Player = {
      id: hostId,
      name: hostName,
      isHost: true,
      isReady: true,
      status: 'idle'
    };

    room.addPlayer(host);
    this.rooms.set(roomId, room);
    this.playerRooms.set(hostId, roomId);

    return room;
  }

  joinRoom(roomCode: string, playerId: string, playerName: string): GameRoom | null {
    const room = this.getRoomByCode(roomCode);

    if (!room) return null;
    if (room.status !== 'waiting') return null;
    if (room.players.size >= 20) return null;

    const player: Player = {
      id: playerId,
      name: playerName,
      isHost: false,
      isReady: false,
      status: 'idle'
    };

    room.addPlayer(player);
    this.playerRooms.set(playerId, room.id);

    return room;
  }

  getRoom(roomId: string): GameRoom | undefined {
    return this.rooms.get(roomId);
  }

  getRoomByCode(code: string): GameRoom | undefined {
    for (const room of this.rooms.values()) {
      if (room.code === code.toUpperCase()) {
        return room;
      }
    }
    return undefined;
  }

  getPlayerRoom(playerId: string): GameRoom | undefined {
    const roomId = this.playerRooms.get(playerId);
    if (!roomId) return undefined;
    return this.rooms.get(roomId);
  }

  leaveRoom(playerId: string): { room: GameRoom; removedPlayer: Player; newHostId?: string } | null {
    const room = this.getPlayerRoom(playerId);
    if (!room) return null;

    const wasHost = room.hostId === playerId;
    const removedPlayer = room.removePlayer(playerId);
    this.playerRooms.delete(playerId);

    if (!removedPlayer) return null;

    if (room.isEmpty()) {
      this.deleteRoom(room.id);
      return { room, removedPlayer };
    }

    return {
      room,
      removedPlayer,
      newHostId: wasHost ? room.hostId : undefined
    };
  }

  deleteRoom(roomId: string): void {
    const room = this.rooms.get(roomId);
    if (room) {
      room.stopTimer();
      // Clean up player mappings
      room.players.forEach((_, playerId) => {
        this.playerRooms.delete(playerId);
      });
      this.rooms.delete(roomId);
    }
  }

  getActiveRoomCount(): number {
    return this.rooms.size;
  }

  getTotalPlayerCount(): number {
    let count = 0;
    this.rooms.forEach(room => {
      count += room.players.size;
    });
    return count;
  }
}

export const roomManager = RoomManager.getInstance();
