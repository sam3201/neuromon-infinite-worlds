# NeuroMon: Infinite Worlds

An infinite procedural open-world monster battler game with neural network AI rivals. Explore, capture, battle, and train monsters in a sci-fi cyberpunk world.

## Features

- **Infinite Procedural World** - Explore a vast world generated using octave simplex noise with diverse biomes (grass, water, forest, mountains, cities, caves, volcanoes, crystal fields, storm zones)
- **1000+ Unique Species** - Catch and train monsters with cyber/sci-fi themed names across 8 elemental types
- **Deep Battle System** - Strategic combat with 80 moves, status effects (paralysis, burn, poison, frozen, sleep), and type effectiveness
- **Neural Network AI** - Rivals that learn and adapt from battles using reinforcement learning
- **Area-Based Progression** - Defeat the "Mega" boss in each area to unlock new regions
- **Cross-Platform** - Play on any device with full PWA support

## Installation

### Play Instantly (Web Browser)

Visit the deployed URL and start playing immediately in your browser.

### Install as App (Recommended)

The game is a Progressive Web App (PWA) that can be installed on any device:

**iOS (iPhone/iPad):**
1. Open the game in Safari
2. Tap the Share button (square with arrow)
3. Scroll down and tap "Add to Home Screen"
4. Tap "Add" to confirm

**Android:**
1. Open the game in Chrome
2. Tap the menu (three dots) or look for the "Install" prompt
3. Tap "Install app" or "Add to Home Screen"
4. Confirm the installation

**Windows/macOS/Linux:**
1. Open the game in Chrome or Edge
2. Look for the install icon in the address bar (or menu)
3. Click "Install NeuroMon"
4. The app will open as a standalone window

### For Developers

#### Prerequisites
- Node.js 18+ 
- PostgreSQL database

#### Local Development

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/neuromon.git
cd neuromon

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your DATABASE_URL

# Push database schema
npm run db:push

# Start development server
npm run dev
```

The game will be available at `http://localhost:5000`

#### Environment Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `SESSION_SECRET` | Secret for session encryption (optional) |

## Gameplay Guide

### Getting Started

1. **Create an Account** - Register with a username and password
2. **Choose Your Starter** - Select your first monster from three options
3. **Battle Your Rival** - Win your first battle against an AI rival
4. **Explore the World** - Move with WASD or arrow keys (or touch joystick on mobile)
5. **Encounter Wild Monsters** - Walk into monsters to start a battle
6. **Capture Monsters** - Use capture devices when wild monsters are weakened
7. **Defeat the Mega** - Each area has a powerful Mega boss to conquer

### Controls

**Desktop:**
- WASD or Arrow Keys - Move
- Mouse Click - Select moves, menu options

**Mobile:**
- Virtual Joystick (left side) - Move
- Touch - Select moves, menu options

### Battle System

- Each monster can learn up to 4 moves
- Moves have elemental types that affect damage (super effective = 1.5x, not very effective = 0.67x)
- Status effects can turn the tide of battle
- When a monster faints, the next team member is sent out automatically

### Element Types

| Element | Strong Against | Weak Against |
|---------|---------------|--------------|
| Fire | Grass, Wind | Water, Earth |
| Water | Fire, Earth | Grass, Electric |
| Grass | Water, Earth | Fire, Wind |
| Wind | Grass, Electric | Fire, Earth |
| Electric | Water, Wind | Earth, Plasma |
| Earth | Fire, Electric | Water, Grass |
| Plasma | Dragon, Electric | Wind, Earth |
| Dragon | Dragon, Plasma | Plasma, Wind |

## Native App Builds (Optional)

For developers who want to create native desktop or mobile apps:

### Desktop (Electron)

```bash
# Install Electron
npm install --save-dev electron electron-builder

# Create main.js for Electron
# Build for your platform
npx electron-builder --win  # Windows
npx electron-builder --mac  # macOS (ARM and Intel)
npx electron-builder --linux  # Linux
```

### Mobile (Capacitor)

```bash
# Install Capacitor
npm install @capacitor/core @capacitor/cli
npx cap init

# Add platforms
npx cap add ios
npx cap add android

# Build and sync
npm run build
npx cap sync

# Open in native IDE
npx cap open ios     # Opens in Xcode
npx cap open android # Opens in Android Studio
```

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Backend:** Express.js, Node.js
- **Database:** PostgreSQL with Drizzle ORM
- **Authentication:** Session-based with bcrypt
- **Real-time:** Socket.IO (multiplayer mode)
- **World Generation:** Simplex noise

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is open source. See the LICENSE file for details.

## Credits

- Pixel art sprites generated for the game
- Fonts: Press Start 2P, Rajdhani, Inter (Google Fonts)
- UI Components: shadcn/ui (Radix UI + Tailwind)
