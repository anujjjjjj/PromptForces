import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { setupSocketHandlers } from './socket/handlers.js';
import { roomManager } from './game/RoomManager.js';
import { ServerToClientEvents, ClientToServerEvents } from '../../shared/types.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);

const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
  cors: {
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true
}));
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    activeRooms: roomManager.getActiveRoomCount(),
    totalPlayers: roomManager.getTotalPlayerCount()
  });
});

// Stats endpoint
app.get('/stats', (req, res) => {
  res.json({
    activeRooms: roomManager.getActiveRoomCount(),
    totalPlayers: roomManager.getTotalPlayerCount()
  });
});

// Setup socket handlers
setupSocketHandlers(io);

const PORT = process.env.PORT || 3001;

httpServer.listen(PORT, () => {
  console.log(`🚀 PromptForces server running on port ${PORT}`);
  console.log(`   Health check: http://localhost:${PORT}/health`);
});
