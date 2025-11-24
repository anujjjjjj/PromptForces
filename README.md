# PromptForces

A real-time multiplayer prompt engineering competition game where players compete to craft the perfect AI prompt.

## Features

- Real-time multiplayer (2-20 players)
- Room-based gameplay with 6-character room codes
- Multiple difficulty levels and 20+ unique challenges
- AI-powered judging using Anthropic's Claude API
- Beautiful cyberpunk-inspired UI with animations
- Score breakdown: Accuracy, Creativity, Efficiency

## Tech Stack

- **Backend:** Node.js + TypeScript + Express + Socket.io
- **Frontend:** React + TypeScript + Vite + Tailwind CSS + Framer Motion
- **AI:** Anthropic Claude API

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Anthropic API key

### Installation

1. Clone the repository:
```bash
git clone <repo-url>
cd promptforces
```

2. Install server dependencies:
```bash
cd server
npm install
```

3. Create `.env` file in server directory:
```bash
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY
```

4. Install client dependencies:
```bash
cd ../client
npm install
```

### Running the App

1. Start the server (Terminal 1):
```bash
cd server
npm run dev
```

2. Start the client (Terminal 2):
```bash
cd client
npm run dev
```

3. Open http://localhost:5173 in your browser

## Game Flow

1. **Create/Join Room** - Players enter their name and create or join a room
2. **Lobby** - Host configures settings, players mark ready
3. **Game** - All players see the same challenge and have 90s to craft their prompt
4. **Judging** - AI evaluates all submissions
5. **Results** - Scores displayed with rankings and feedback

## Project Structure

```
promptforces/
├── server/           # Backend Node.js server
│   ├── src/
│   │   ├── server.ts
│   │   ├── game/     # Game logic
│   │   ├── services/ # AI judge
│   │   └── socket/   # Socket handlers
│   └── package.json
├── client/           # React frontend
│   ├── src/
│   │   ├── views/    # Page components
│   │   ├── components/
│   │   └── context/  # Game state
│   └── package.json
└── shared/           # Shared TypeScript types
    └── types.ts
```

## License

MIT
