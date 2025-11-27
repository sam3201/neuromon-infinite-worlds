# NeuroMon: Infinite Worlds

## Overview

NeuroMon is an infinite procedural open-world monster battler game with AI rivals. Players explore a procedurally generated world, encounter and capture monsters (NeuroMons), battle AI-controlled rival trainers, and build their team. The game features:

- **Infinite procedural world generation** using octave simplex noise for terrain variety (grass, water, forest, mountains, cities, healing centers, caves, volcanoes, crystal fields, storm zones)
- **64x64 pixel art tile system** with proper sprite-based terrain rendering and decorations
- **Monster collection system** with 8 elemental types (fire, water, grass, wind, electric, earth, plasma, dragon) and 4 rarity tiers (common, uncommon, rare, legendary)
- **1000 unique species** with cyber/sci-fi themed names (e.g., NeuroByte, CyberDrone, QuantumCore) and element-based stat distributions
- **80 battle moves** (10 per element) with low damage values (3-15 power), status effects, and level requirements
- **Deep battle system** with low damage formula: (basePower + attack * 0.5 - defense * 0.3) × levelModifier × effectiveness × critMultiplier
- **Status effects system**: paralysis (25% skip turn), burn (5% DoT + attack reduction), poison (10% DoT), frozen (skip + thaw mechanics), sleep (2-4 turns)
- **Move learning system** - Pokemon learn new moves as they level up, replacing weakest move if full (max 4 moves)
- **Sprite variation system** - 128 visual variants using CSS hue-rotate filters (16 hues × 8 elements) with rarity-based glows (blue/gold/purple)
- **Unlimited move usage** - no PP/move limits for simpler gameplay
- **Team switching in battle** - when a monster faints, automatically switches to next alive monster
- **Game Over system** - when all 6 monsters die, enter spectator mode
- **Pokemon Storage Box** - store unlimited Pokemon beyond the 6-member party limit, with database persistence via `isInStorage` field
- **Item system** - berries for healing (Oran Berry, Sitrus Berry) and stat boost chips (Power Chip, Shield Chip)
- **AI vs AI Experiment Mode** (/experiment) - Watch two AI agents battle autonomously with configurable speed and statistics tracking
- **Multiplayer Lobby System** - Up to 6 players can join the same world
- **Real-time WebSocket synchronization** - See other players moving in the world
- **Shared game over** - In multiplayer, when one player loses, all players lose
- **Mobile support** with virtual joystick and responsive UI for phones/tablets
- **Progressive Web App (PWA)** - Installable on Windows, macOS, iOS, and Android directly from the browser
- **Starter selection flow** with immediate rival battle after choosing first monster
- **Player progression** including leveling, inventory management, and team building
- **Healing centers** scattered throughout the world for restoring monster health
- **Persistent game state** with user authentication and database-backed save system

## Cross-Platform Support

The game is a Progressive Web App (PWA) that can be installed on any platform:

- **Windows/macOS/Linux**: Open the game in Chrome/Edge, click the install button in the address bar
- **iOS (iPhone/iPad)**: Open in Safari, tap Share → "Add to Home Screen"
- **Android**: Open in Chrome, tap the "Install" prompt or menu → "Add to Home Screen"

For native desktop apps, the codebase can be wrapped with Electron. For native mobile apps, Capacitor can be used.

## Multiplayer System

The game supports real-time multiplayer with up to 6 players:

1. **Lobby Browser** (/lobbies) - View and join public lobbies or create your own
2. **Lobby Room** (/lobby/:id) - Waiting room with player slots, ready status, and host controls
3. **Multiplayer Game** (/multiplayer/:lobbyId) - Shared world with real-time position sync
4. **WebSocket Server** - Socket.IO-based real-time communication for player positions and events

## GitHub Repository

To share the game code on GitHub:

1. Open the Git pane in Replit (click the branch icon in the left sidebar)
2. Click "Connect to GitHub" and authorize Replit
3. Create a new repository or connect to an existing one
4. Use the Git pane to commit and push changes

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- React with TypeScript for UI components
- Vite as the build tool and dev server
- Wouter for client-side routing
- TanStack Query for server state management
- Framer Motion for animations
- Shadcn UI component library (Radix UI primitives with Tailwind CSS)

**Key Design Patterns:**
- Component-based architecture with separation between game logic and UI presentation
- Custom hooks for cross-cutting concerns (authentication, game persistence, mobile detection)
- Canvas-based rendering for the game world using HTML5 Canvas API
- State management through React hooks and context where needed

**Frontend Structure:**
- `/client/src/components/game/` - Game-specific components (GameCanvas, BattleOverlay, ShopOverlay, RivalAI, TrainingVisualizer)
- `/client/src/components/ui/` - Reusable UI components from Shadcn
- `/client/src/pages/` - Route-level components
- `/client/src/game/` - Game engine logic (world generation, types, constants)
- `/client/src/hooks/` - Custom React hooks
- `/client/src/lib/` - Utility functions and API client

**Styling Approach:**
- Tailwind CSS v4 with custom theme configuration
- Dark sci-fi theme with cyber/game aesthetic (purple/cyan accents)
- Custom fonts: Press Start 2P for retro game feel, Rajdhani for sci-fi UI, Inter for general text
- CSS variables for theming with HSL color definitions

### Backend Architecture

**Technology Stack:**
- Express.js as the web server framework
- Node.js with TypeScript
- Session-based authentication using express-session
- Bcrypt for password hashing
- PostgreSQL database via Neon serverless

**API Design:**
- RESTful API structure under `/api` prefix
- Session-based authentication with middleware guards
- JSON request/response format
- CRUD operations for users, players, pokemon, rivals, and battles

**Key Routes:**
- `/api/auth/*` - Authentication endpoints (register, login, logout, me)
- `/api/player/*` - Player management (get, update)
- `/api/pokemon/*` - Pokemon operations (get team, create, update)
- `/api/rivals/*` - Rival management (get all, create, update)
- `/api/battles/*` - Battle history and creation
- `/api/game/*` - Game state save/load operations

**Middleware Stack:**
- JSON body parsing with raw body preservation
- URL-encoded form parsing
- Session management with secure cookies
- Request logging with timing
- Authentication guards for protected routes

### Data Storage

**Database Technology:**
- PostgreSQL via Neon serverless driver (@neondatabase/serverless)
- Drizzle ORM for type-safe database operations
- Schema-first approach with Drizzle schema definitions

**Schema Design:**

*Users Table:*
- Stores authentication credentials (username, hashed password)
- UUID primary key

*Players Table:*
- One-to-one relationship with users
- Stores player state (name, level, position, money, inventory as JSONB)
- Position stored in pixel coordinates
- Inventory includes capture devices and potions

*Pokemon Table:*
- One-to-many relationship with players
- Stores monster attributes (name, element, rarity, level, HP, moves as JSONB, sprite)
- Cascade delete when player is removed

*Rivals Table:*
- Stores AI rival trainer state (name, level, position, state, stats as JSONB, team as JSONB)
- Stats track wins/losses/episodes for reinforcement learning theme
- Team stored as JSON for simplicity

*Battles Table:*
- Records battle history (partially shown in schema, tracks player vs rival encounters)

**Data Access Layer:**
- Repository pattern implemented through `DrizzleStorage` class
- Interface-based design (`IStorage`) for potential alternative implementations
- Async/await for all database operations
- Transaction support for complex operations (e.g., user creation with player and starter pokemon)

### Authentication and Authorization

**Authentication Strategy:**
- Session-based authentication using express-session
- Sessions stored in memory (development) or can be configured for production persistence
- HTTP-only cookies for session management
- Secure cookies in production environment

**Password Security:**
- Bcrypt hashing with configurable salt rounds (default: 10)
- Passwords never stored in plaintext
- Hash comparison for login verification

**Authorization Pattern:**
- `requireAuth` middleware for protecting routes
- Session userId checked before allowing access to player data
- User can only access their own player/pokemon data

### External Dependencies

**Database Service:**
- Neon serverless PostgreSQL (cloud-hosted)
- Connection via DATABASE_URL environment variable
- Serverless architecture for automatic scaling

**Asset Management:**
- Static assets stored in `/client/public` and `/attached_assets`
- Generated pixel art images for game sprites and UI elements
- Vite handles asset bundling and optimization

**Font Services:**
- Google Fonts CDN for web fonts (Press Start 2P, Rajdhani, Inter)

**UI Component Library:**
- Shadcn UI (local components built on Radix UI primitives)
- Lucide React for icons
- No external API calls for UI components

**Development Tools:**
- Replit-specific plugins for development experience (@replit/vite-plugin-*)
- ESBuild for server-side bundling in production
- TypeScript for type safety across the stack

**Session Storage:**
- In-memory session store for development
- connect-pg-simple available for PostgreSQL-backed sessions in production

**Game Engine:**
- simplex-noise for procedural world generation
- Custom canvas rendering without external game engine
- React-use for keyboard input handling