# CLAUDE.md - AI Assistant Guide for PromptForces

This document provides comprehensive guidance for AI assistants working on the PromptForces codebase.

## Project Overview

**PromptForces** is a real-time multiplayer prompt engineering competition game where 2-20 players compete to craft the perfect AI prompt. Players are given creative challenges and their prompts are evaluated by Claude AI on accuracy, creativity, and efficiency.

### Key Facts
- **Type**: Real-time multiplayer game
- **Stack**: Node.js + TypeScript + Socket.io (backend), React + TypeScript + Vite (frontend)
- **AI**: Anthropic Claude Sonnet 4
- **Architecture**: Monorepo with separate server/client packages + shared types
- **State**: In-memory (no database), WebSocket-based synchronization

---

## Repository Structure

```
/home/user/PromptForces/
├── server/                   # Backend Node.js server
│   ├── src/
│   │   ├── server.ts        # Main server entry point
│   │   ├── game/            # Game logic and state management
│   │   │   ├── GameRoom.ts  # Individual room class (players, state, timer)
│   │   │   ├── RoomManager.ts # Singleton manager for all rooms
│   │   │   └── challenges.ts  # 26 challenges across 4 difficulty levels
│   │   ├── services/
│   │   │   └── aiJudge.ts   # Claude API integration & scoring logic
│   │   └── socket/
│   │       └── handlers.ts  # Socket.io event handlers (create, join, submit, etc.)
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
├── client/                   # React frontend
│   ├── src/
│   │   ├── App.tsx          # Main app wrapper with GameProvider
│   │   ├── main.tsx         # React entry point
│   │   ├── index.css        # Tailwind styles + custom animations
│   │   ├── views/           # Full-page components (Home, Lobby, Game, Results)
│   │   ├── components/      # Reusable UI components
│   │   └── context/
│   │       └── GameContext.tsx # Global state + socket connection
│   ├── package.json
│   ├── vite.config.ts       # Vite config with Socket.io proxy
│   ├── tailwind.config.js   # Custom cyberpunk theme
│   └── postcss.config.js
├── shared/                   # Shared TypeScript types
│   └── types.ts             # Interfaces used by both client & server
├── README.md                # User-facing documentation
└── CLAUDE.md                # This file
```

---

## Development Workflows

### Setting Up Development Environment

1. **Install Dependencies**:
   ```bash
   cd /home/user/PromptForces/server && npm install
   cd /home/user/PromptForces/client && npm install
   ```

2. **Configure Environment**:
   ```bash
   cd /home/user/PromptForces/server
   cp .env.example .env
   # Edit .env and add: ANTHROPIC_API_KEY=your_key_here
   ```

3. **Start Development Servers**:
   ```bash
   # Terminal 1: Backend (runs on http://localhost:3001)
   cd /home/user/PromptForces/server && npm run dev

   # Terminal 2: Frontend (runs on http://localhost:5173)
   cd /home/user/PromptForces/client && npm run dev
   ```

### Building for Production

```bash
# Server build
cd /home/user/PromptForces/server
npm run build    # Compiles to dist/
npm start        # Runs compiled version

# Client build
cd /home/user/PromptForces/client
npm run build    # Type-check + Vite build to dist/
npm run preview  # Preview production build
```

---

## Key Architectural Patterns

### 1. Type-Safe Socket Communication

All socket events are strictly typed using shared interfaces:

```typescript
// Defined in shared/types.ts
interface ServerToClientEvents {
  'room-created': (data: { roomId: string; roomCode: string }) => void;
  'room-joined': (data: { room: RoomState }) => void;
  // ... 15+ more events
}

interface ClientToServerEvents {
  'create-room': (data: { playerName: string }) => void;
  'join-room': (data: { roomCode: string; playerName: string }) => void;
  // ... 10+ more events
}
```

**When adding new features**: Always update `shared/types.ts` first, then implement in server/handlers.ts and client/GameContext.tsx.

### 2. Singleton Room Manager

The `RoomManager` class (server/src/game/RoomManager.ts) uses the singleton pattern:

```typescript
class RoomManager {
  private static instance: RoomManager;
  private rooms: Map<string, GameRoom> = new Map();

  static getInstance(): RoomManager {
    if (!RoomManager.instance) {
      RoomManager.instance = new RoomManager();
    }
    return RoomManager.instance;
  }
}

export const roomManager = RoomManager.getInstance();
```

**Key Operations**:
- `createRoom()`: Generates unique 6-char room code
- `getRoom(roomId)`: Retrieves room by ID
- `getRoomByCode(code)`: Case-insensitive lookup
- `deleteRoom(roomId)`: Cleanup when last player leaves

### 3. Game Room State Machine

Each `GameRoom` instance (server/src/game/GameRoom.ts) manages:

```typescript
class GameRoom {
  status: 'waiting' | 'active' | 'judging' | 'results';
  players: Map<string, Player>;         // O(1) lookup by socket ID
  submissions: Map<string, Submission>; // Prompt submissions
  currentChallenge: Challenge | null;
  timeRemaining: number;
  timerInterval: NodeJS.Timeout | null;
  results: JudgeResult[] | null;
  settings: GameSettings;               // Difficulty, time limit, rounds
}
```

**State Transitions**:
```
waiting → (host starts) → active → (timer expires) → judging → results → (next round) → active
                                                                      ↓
                                                              (return to lobby) → waiting
```

### 4. React Context for Global State

Client state is managed via `GameContext.tsx` using React Context + hooks:

```typescript
const GameContext = createContext<GameContextType | undefined>(undefined);

// Provides:
- socket: TypedSocket | null
- currentView: 'home' | 'lobby' | 'game' | 'judging' | 'results'
- room: RoomState | null
- challenge: Challenge | null
- results: JudgeResult[] | null
- Actions: createRoom, joinRoom, submitPrompt, etc.
```

**Data Flow**:
1. Component calls context action (e.g., `submitPrompt('my prompt')`)
2. Context emits socket event to server
3. Server updates GameRoom state
4. Server broadcasts event to all clients in room
5. Clients update context state
6. React re-renders affected components

---

## Critical Implementation Details

### Room Code Generation

Room codes are 6 characters, uppercase alphanumeric, excluding confusing characters:

```typescript
// Valid characters: A-Z, 2-9 (no O, I, 1, 0)
const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

// Generation logic in RoomManager.ts:
- Randomly generate 6-char code
- Check uniqueness against existing rooms
- Recursively regenerate if collision
- Store mapping: roomCode → roomId
```

**When joining**: Code is case-insensitive (`abc123` === `ABC123`)

### AI Judge Flow

The AI judging system (server/src/services/aiJudge.ts) has two phases:

**Phase 1: Execute Prompt**
```typescript
1. Send player's prompt to Claude Sonnet 4
2. Collect response + token count (via usage metadata)
3. Store for evaluation
```

**Phase 2: Evaluate Result**
```typescript
1. Send structured prompt to Claude with:
   - Challenge description & success criteria
   - Player's original prompt
   - AI's response to that prompt
2. Request JSON scoring:
   {
     accuracy: 0-40,
     creativity: 0-30,
     efficiency: 0-30,
     feedback: "detailed explanation"
   }
3. Parse JSON, clamp scores, calculate total
4. Rank all players by total score
```

**Fallback**: If AI judge fails, defaults to [20, 15, 15, "Error occurred"]

### Timer Management

Timers are managed server-side with 1-second intervals:

```typescript
// GameRoom.ts
startTimer(duration: number) {
  this.timeRemaining = duration;
  this.timerInterval = setInterval(() => {
    this.timeRemaining--;
    io.to(this.id).emit('timer-tick', { timeRemaining: this.timeRemaining });

    if (this.timeRemaining <= 0) {
      this.stopTimer();
      this.startJudging();
    }
  }, 1000);
}
```

**Important**: Always call `clearInterval()` when stopping timers to prevent memory leaks.

### Player Disconnection Handling

When a socket disconnects (server/src/socket/handlers.ts):

```typescript
1. Remove player from GameRoom
2. If player was host → assign new host (first remaining player)
3. Broadcast 'player-left' event to room
4. If no players remain → delete room
5. Emit 'host-changed' if host was reassigned
```

**Host reassignment**: First player in players Map becomes new host.

---

## Tech Stack & Dependencies

### Backend (server/package.json)
- **express** (4.18.2): HTTP server
- **socket.io** (4.7.2): WebSocket communication
- **@anthropic-ai/sdk** (0.39.0): Claude API client
- **cors** (2.8.5): Cross-origin requests
- **dotenv** (16.3.1): Environment variables
- **typescript** (5.3.2): Type safety
- **tsx** (4.6.0): TypeScript execution (dev)

### Frontend (client/package.json)
- **react** (18.2.0): UI library
- **vite** (5.0.8): Build tool & dev server
- **socket.io-client** (4.7.2): WebSocket client
- **tailwindcss** (3.3.6): Utility-first CSS
- **framer-motion** (10.16.16): Animations
- **canvas-confetti** (1.9.2): Celebration effects
- **typescript** (5.3.2): Type safety

### Design System (Cyberpunk Theme)

**Colors** (tailwind.config.js):
```javascript
colors: {
  'deep-navy': '#0a0e27',     // Background
  'surface': '#131929',       // Cards
  'cyber-cyan': '#00f5ff',    // Primary
  'hot-pink': '#ff2e97',      // Accent
  'neon-green': '#00ff88',    // Success
  'bright-yellow': '#ffd600', // Warning
  'steel-gray': '#8892b0'     // Text
}
```

**Fonts**:
- Display: Orbitron (headings)
- Body: Inter (content)
- Mono: JetBrains Mono (code/prompts)

**Custom Animations** (tailwind.config.js):
- `pulse-glow`: Glowing effect
- `slide-up`: Entry animation
- `float`: Gentle hover
- `typing`: Typing indicator

---

## Common Workflows for AI Assistants

### Adding a New Challenge

1. **Update challenges.ts**:
   ```typescript
   // server/src/game/challenges.ts
   export const CHALLENGES: Challenge[] = [
     {
       id: 'new-challenge-id',
       title: 'Challenge Title',
       description: 'What the player needs to do',
       successCriteria: [
         'Criterion 1',
         'Criterion 2'
       ],
       difficulty: 'medium',
       exampleSolution: 'Optional hint'
     },
     // ... existing challenges
   ];
   ```

2. **Test in game**: Select appropriate difficulty level in lobby

### Adding a New Socket Event

1. **Define types in shared/types.ts**:
   ```typescript
   interface ClientToServerEvents {
     'new-event': (data: { someField: string }) => void;
   }

   interface ServerToClientEvents {
     'new-response': (data: { result: string }) => void;
   }
   ```

2. **Implement handler in server/src/socket/handlers.ts**:
   ```typescript
   socket.on('new-event', (data) => {
     const room = roomManager.getRoom(socket.data.roomId);
     // ... handle logic
     io.to(room.id).emit('new-response', { result: 'success' });
   });
   ```

3. **Add context action in client/src/context/GameContext.tsx**:
   ```typescript
   const newAction = (someField: string) => {
     if (!socket) return;
     socket.emit('new-event', { someField });
   };

   // Add to context value
   return (
     <GameContext.Provider value={{ newAction, /* ... */ }}>
   ```

4. **Use in component**:
   ```typescript
   const { newAction } = useGame();
   newAction('test');
   ```

### Modifying Game Settings

Game settings are defined in `shared/types.ts`:

```typescript
interface GameSettings {
  difficulty: 'easy' | 'medium' | 'hard' | 'nightmare';
  timeLimit: number;     // Seconds per round
  totalRounds: number;   // Number of rounds
}
```

Default values set in `GameRoom.ts` constructor:
```typescript
this.settings = {
  difficulty: 'medium',
  timeLimit: 90,
  totalRounds: 3
};
```

**To add new setting**:
1. Add to `GameSettings` interface
2. Update `updateSettings` handler in server
3. Add UI control in `client/src/views/Lobby.tsx`
4. Update `settings-updated` event handling

### Creating a New View

1. **Create view component**:
   ```typescript
   // client/src/views/NewView.tsx
   import { useGame } from '../context/GameContext';

   export function NewView() {
     const { room, playerId } = useGame();
     return <div>New View Content</div>;
   }
   ```

2. **Add to GameView type**:
   ```typescript
   // shared/types.ts
   type GameView = 'home' | 'lobby' | 'game' | 'judging' | 'results' | 'newview';
   ```

3. **Add to view switcher**:
   ```typescript
   // client/src/App.tsx
   const renderView = () => {
     switch (currentView) {
       case 'newview':
         return <NewView />;
       // ... other cases
     }
   };
   ```

4. **Navigate to view**:
   ```typescript
   const { setCurrentView } = useGame();
   setCurrentView('newview');
   ```

### Debugging Socket Events

**Server-side logging**:
```typescript
// server/src/socket/handlers.ts
socket.on('some-event', (data) => {
  console.log('[Socket]', socket.id, 'some-event', data);
  // ... handle event
});
```

**Client-side logging**:
```typescript
// client/src/context/GameContext.tsx
useEffect(() => {
  if (!socket) return;

  socket.onAny((event, ...args) => {
    console.log('[Socket]', event, args);
  });
}, [socket]);
```

**Connection issues**:
- Check Vite proxy config (client/vite.config.ts)
- Verify server is running on port 3001
- Check CORS configuration in server.ts
- Look for reconnection attempts in browser console

---

## Important Constraints & Gotchas

### State Management
- **No database**: All state is in-memory. Server restart clears all rooms.
- **No persistence**: Players disconnected for >5s are removed from room.
- **Single source of truth**: Server owns all game state; client is view layer.

### Socket Communication
- **Room scoping**: Always use `io.to(roomId).emit()` for room-specific events
- **Error handling**: Wrap handlers in try-catch and emit 'error' events
- **Type safety**: Never bypass TypeScript types on socket events

### Game Rules
- **Max players**: 20 per room (enforced in join handler)
- **Max prompt length**: 2000 characters (enforced client + server)
- **Only host can**: Update settings, start game
- **Timer is authoritative**: Server-side timer, client just displays
- **Submissions after time**: Rejected with error

### Performance
- **O(1) lookups**: Use Map for players/submissions, not arrays
- **Broadcast minimization**: Only emit to affected room, not globally
- **Timer cleanup**: Always clear intervals in stopTimer()
- **Socket leak prevention**: Clean up all listeners on disconnect

### AI Judge
- **API failures**: Has fallback scores, but should log errors
- **Token counting**: Uses Claude API usage metadata
- **Timeout**: Claude API calls have implicit timeout, handle gracefully
- **Cost**: Each round costs ~2-4 API calls per player (prompt execution + judging)

---

## File Path Reference

All paths are absolute from repository root:

### Server
- Main entry: `/home/user/PromptForces/server/src/server.ts`
- Game room: `/home/user/PromptForces/server/src/game/GameRoom.ts`
- Room manager: `/home/user/PromptForces/server/src/game/RoomManager.ts`
- Challenges: `/home/user/PromptForces/server/src/game/challenges.ts`
- AI judge: `/home/user/PromptForces/server/src/services/aiJudge.ts`
- Socket handlers: `/home/user/PromptForces/server/src/socket/handlers.ts`

### Client
- App wrapper: `/home/user/PromptForces/client/src/App.tsx`
- Game context: `/home/user/PromptForces/client/src/context/GameContext.tsx`
- Views:
  - Home: `/home/user/PromptForces/client/src/views/Home.tsx`
  - Lobby: `/home/user/PromptForces/client/src/views/Lobby.tsx`
  - Game: `/home/user/PromptForces/client/src/views/Game.tsx`
  - Judging: `/home/user/PromptForces/client/src/views/Judging.tsx`
  - Results: `/home/user/PromptForces/client/src/views/Results.tsx`

### Shared
- Types: `/home/user/PromptForces/shared/types.ts`

### Configuration
- Server tsconfig: `/home/user/PromptForces/server/tsconfig.json`
- Client tsconfig: `/home/user/PromptForces/client/tsconfig.json`
- Vite config: `/home/user/PromptForces/client/vite.config.ts`
- Tailwind config: `/home/user/PromptForces/client/tailwind.config.js`

---

## Testing Strategy

**Current state**: No formal testing framework configured.

**Recommended setup**:

### Server Testing
```bash
cd /home/user/PromptForces/server
npm install --save-dev jest @types/jest ts-jest
npx ts-jest config:init
```

**Test priorities**:
1. Room code generation uniqueness
2. GameRoom state transitions
3. Player join/leave logic
4. Host reassignment
5. Timer accuracy
6. AI judge score parsing

### Client Testing
```bash
cd /home/user/PromptForces/client
npm install --save-dev vitest @testing-library/react @testing-library/jest-dom
```

**Test priorities**:
1. GameContext state updates
2. Component rendering with mock data
3. Socket event emission
4. View transitions
5. Form validation (room codes, prompts)

---

## Code Style Conventions

### TypeScript
- **Strict mode**: Enabled in both server and client
- **Explicit types**: Avoid `any`, use proper interfaces
- **Null safety**: Check for null/undefined before access
- **Imports**: Use relative paths, organize by external → internal → types

### React
- **Functional components**: No class components
- **Hooks**: useEffect for side effects, useMemo for expensive computations
- **Props**: Always define interface for component props
- **State**: Use context for global, useState for local

### Naming
- **Files**: PascalCase for components (Home.tsx), camelCase for utilities
- **Functions**: camelCase (submitPrompt, createRoom)
- **Constants**: UPPER_SNAKE_CASE (CHALLENGES, CHARS)
- **Interfaces**: PascalCase (Player, GameRoom, Challenge)

### CSS
- **Tailwind first**: Use utility classes over custom CSS
- **Custom classes**: Only for complex animations or reusable patterns
- **Responsive**: Mobile-first, use Tailwind breakpoints (md:, lg:)

---

## Environment Variables

### Required
```bash
# /home/user/PromptForces/server/.env
ANTHROPIC_API_KEY=sk-ant-...  # Get from https://console.anthropic.com
```

### Optional
```bash
PORT=3001  # Default port for server
```

### Client
No environment variables needed. Backend URL is hardcoded to `http://localhost:3001` for development.

**For production**: Update socket connection URL in `GameContext.tsx`.

---

## Useful Commands

### Development
```bash
# Start both servers
cd /home/user/PromptForces/server && npm run dev &
cd /home/user/PromptForces/client && npm run dev

# Type checking
npm run type-check  # In client/

# Linting (if configured)
npm run lint
```

### Debugging
```bash
# Server logs
cd /home/user/PromptForces/server
npm run dev | grep "Socket"  # Filter socket events

# Check active connections
curl http://localhost:3001/stats
```

### Git Workflow
```bash
# Current branch
git status

# Create feature branch
git checkout -b feature/new-challenge

# Commit with descriptive message
git add .
git commit -m "feat: Add nightmare difficulty challenge 'Quantum Haiku'"

# Push to remote
git push -u origin claude/claude-md-mif1ndmrjn9rhb7e-01WoadMQ5ZkMSqM4m9fU8UU8
```

---

## Quick Reference: Key Interfaces

### Player
```typescript
interface Player {
  id: string;           // Socket ID
  name: string;         // Display name
  isReady: boolean;     // Ready status in lobby
  isHost: boolean;      // Can modify settings
  status: 'idle' | 'typing' | 'submitted';
}
```

### Challenge
```typescript
interface Challenge {
  id: string;
  title: string;
  description: string;
  successCriteria: string[];
  difficulty: 'easy' | 'medium' | 'hard' | 'nightmare';
  exampleSolution?: string;
}
```

### JudgeResult
```typescript
interface JudgeResult {
  playerId: string;
  playerName: string;
  scores: {
    accuracy: number;    // 0-40
    creativity: number;  // 0-30
    efficiency: number;  // 0-30
    total: number;       // Sum
  };
  feedback: string;
  prompt: string;
  response: string;
  rank: number;          // 1-based ranking
}
```

### RoomState
```typescript
interface RoomState {
  roomId: string;
  roomCode: string;
  hostId: string;
  players: Player[];
  status: 'waiting' | 'active' | 'judging' | 'results';
  settings: GameSettings;
  currentRound: number;
  totalRounds: number;
}
```

---

## Troubleshooting

### "Cannot connect to server"
1. Check server is running: `curl http://localhost:3001/health`
2. Verify Vite proxy config points to correct port
3. Check CORS is enabled in server.ts
4. Look for firewall blocking port 3001

### "Room not found"
1. Verify room code is uppercase
2. Check room wasn't deleted (last player left)
3. Confirm server hasn't restarted (clears in-memory state)

### "Judging takes too long"
1. Check ANTHROPIC_API_KEY is valid
2. Verify API quota not exceeded
3. Look for Claude API errors in server logs
4. Consider increasing timeout in aiJudge.ts

### "Timer desyncs between clients"
1. Timer is server-authoritative (trust server)
2. Client renders `timeRemaining` from socket events
3. Network lag affects display, not actual timer
4. Submissions still validated server-side

### "Players stuck in room"
1. Check disconnect handlers are registered
2. Verify cleanup logic in GameRoom.removePlayer()
3. Force remove via room manager if needed
4. Server restart clears all rooms

---

## Additional Resources

- **Anthropic Claude API Docs**: https://docs.anthropic.com/
- **Socket.io Docs**: https://socket.io/docs/v4/
- **React Context Docs**: https://react.dev/reference/react/useContext
- **Tailwind CSS Docs**: https://tailwindcss.com/docs
- **Framer Motion Docs**: https://www.framer.com/motion/

---

## Contributing Guidelines

### Before Making Changes
1. Read relevant sections of this CLAUDE.md
2. Understand the affected data flow (client → server → broadcast)
3. Check if shared types need updating
4. Consider backward compatibility

### When Implementing Features
1. Update `shared/types.ts` first
2. Implement server-side logic in handlers.ts
3. Update GameRoom methods if needed
4. Add client-side context actions
5. Create/update UI components
6. Test with multiple clients (open multiple browser tabs)

### Code Quality
- Maintain TypeScript strict mode compliance
- Add JSDoc comments for complex logic
- Keep components under 300 lines
- Extract reusable logic to utilities
- Prefer composition over inheritance

### Performance Considerations
- Avoid unnecessary socket broadcasts
- Use React.memo for expensive renders
- Debounce rapid user inputs (typing status)
- Clean up intervals/timeouts
- Use Map/Set for O(1) operations

---

## Version History

- **v1.0** (2024): Initial implementation
  - 26 challenges across 4 difficulty levels
  - Real-time multiplayer with Socket.io
  - Claude Sonnet 4 integration for judging
  - Cyberpunk-themed UI

---

**Last Updated**: 2025-11-25
**Repository**: /home/user/PromptForces
**Current Branch**: claude/claude-md-mif1ndmrjn9rhb7e-01WoadMQ5ZkMSqM4m9fU8UU8

This document is maintained to help AI assistants understand and work effectively with the PromptForces codebase. Update this file when making significant architectural changes.
