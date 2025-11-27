import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import bcrypt from "bcrypt";
import { storage } from "./storage";
import { WildController } from "./wild-controller";
import { insertUserSchema, insertPlayerSchema, updatePlayerSchema, insertBattleSchema, insertLobbySchema } from "@shared/schema";
import { TILE_SIZE } from "../client/src/game/constants";
import { getBasicMovesForElement } from "./data/moves";

const wildController = new WildController(storage);

function getBiomeForArea(areaNumber: number): string {
  const biomes = ['grassland', 'forest', 'desert', 'volcanic', 'tundra', 'swamp', 'mountain', 'ocean'];
  const biomeIndex = Math.floor((areaNumber - 1) / 2) % biomes.length;
  return biomes[biomeIndex];
}

function getLevelRangeForArea(areaNumber: number): { minLevel: number; maxLevel: number } {
  const minLevel = Math.max(1, (areaNumber - 1) * 2 + 1);
  const maxLevel = minLevel + 3;
  return { minLevel, maxLevel };
}

const SALT_ROUNDS = 10;

declare module "express-session" {
  interface SessionData {
    userId?: string;
  }
}

const requireAuth = (req: Request, res: Response, next: Function) => {
  if (!req.session.userId) {
    return res.status(401).json({ message: "Not authenticated" });
  }
  next();
};

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.use(session({
    secret: process.env.SESSION_SECRET || 'neuro-mon-dev-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: { 
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000
    }
  }));

  // ============ AUTH ROUTES ============
  
  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const parsed = insertUserSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid input", errors: parsed.error.errors });
      }

      const existing = await storage.getUserByUsername(parsed.data.username);
      if (existing) {
        return res.status(409).json({ message: "Username already exists" });
      }

      const hashedPassword = await bcrypt.hash(parsed.data.password, SALT_ROUNDS);

      const result = await storage.createUserWithPlayerNoStarter({
        username: parsed.data.username,
        password: hashedPassword
      }, {
        name: parsed.data.username,
        level: 1,
        positionX: 100 * TILE_SIZE,
        positionY: 100 * TILE_SIZE,
        money: 50,
        inventoryJson: { 
          captureDevices: 2, 
          potions: 1, 
          oranBerries: 3, 
          sitrusBerries: 1, 
          powerChips: 1, 
          shieldChips: 1 
        }
      });

      req.session.userId = result.user.id;

      res.status(201).json({ 
        message: "Account created", 
        user: { id: result.user.id, username: result.user.username },
        playerId: result.player.id
      });
    } catch (error) {
      console.error("Register error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ message: "Username and password required" });
      }

      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      req.session.userId = user.id;
      
      res.json({ 
        message: "Logged in",
        user: { id: user.id, username: user.username }
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post("/api/auth/logout", (req: Request, res: Response) => {
    req.session.destroy(() => {
      res.json({ message: "Logged out" });
    });
  });

  app.get("/api/auth/me", async (req: Request, res: Response) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const user = await storage.getUser(req.session.userId);
    if (!user) {
      req.session.destroy(() => {});
      return res.status(401).json({ message: "User not found" });
    }

    res.json({ user: { id: user.id, username: user.username } });
  });

  // ============ WORLD ROUTES ============

  app.get("/api/worlds", requireAuth, async (req: Request, res: Response) => {
    try {
      const worlds = await storage.getWorldsByHostId(req.session.userId!);
      res.json(worlds.map(w => ({
        id: w.id,
        name: w.name,
        mode: w.mode,
        maxPlayers: w.maxPlayers,
        seed: w.seed,
        isActive: w.isActive,
        createdAt: w.createdAt
      })));
    } catch (error) {
      console.error("Get worlds error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post("/api/worlds", requireAuth, async (req: Request, res: Response) => {
    try {
      const { name, mode, maxPlayers } = req.body;
      
      if (!name) {
        return res.status(400).json({ message: "World name is required" });
      }
      
      const world = await storage.createWorld({
        hostId: req.session.userId!,
        name,
        mode: mode || 'single',
        maxPlayers: mode === 'multiplayer' ? (maxPlayers || 2) : 1,
        seed: Math.floor(Math.random() * 1000000),
        isActive: true
      });
      
      res.status(201).json({
        id: world.id,
        name: world.name,
        mode: world.mode,
        maxPlayers: world.maxPlayers,
        seed: world.seed
      });
    } catch (error) {
      console.error("Create world error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.get("/api/worlds/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const world = await storage.getWorld(req.params.id);
      if (!world) {
        return res.status(404).json({ message: "World not found" });
      }
      
      const players = await storage.getPlayersByWorldId(world.id);
      
      res.json({
        id: world.id,
        name: world.name,
        mode: world.mode,
        maxPlayers: world.maxPlayers,
        seed: world.seed,
        isActive: world.isActive,
        playerCount: players.length
      });
    } catch (error) {
      console.error("Get world error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.delete("/api/worlds/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const world = await storage.getWorld(req.params.id);
      if (!world) {
        return res.status(404).json({ message: "World not found" });
      }
      
      if (world.hostId !== req.session.userId) {
        return res.status(403).json({ message: "Not authorized to delete this world" });
      }
      
      await storage.deleteWorld(world.id);
      res.json({ message: "World deleted" });
    } catch (error) {
      console.error("Delete world error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  // ============ GAME STATE ROUTES ============

  app.get("/api/game/load", requireAuth, async (req: Request, res: Response) => {
    try {
      const player = await storage.getPlayerByUserId(req.session.userId!);
      if (!player) {
        return res.status(404).json({ message: "No save found" });
      }

      const allPokemon = await storage.getPokemonByPlayerId(player.id);
      const team = allPokemon.filter(p => !p.isInStorage);
      const storageBox = allPokemon.filter(p => p.isInStorage);
      const rivals = await storage.getAllRivals();

      const defaultInventory = { 
        captureDevices: 2, 
        potions: 1, 
        oranBerries: 0, 
        sitrusBerries: 0, 
        powerChips: 0, 
        shieldChips: 0 
      };
      const inventory = { ...defaultInventory, ...(player.inventoryJson as object) };
      
      const mapPokemon = (p: any) => ({
        id: p.id,
        name: p.name,
        element: p.element as 'fire' | 'water' | 'grass',
        rarity: p.rarity as 'common' | 'uncommon' | 'rare' | 'legendary',
        level: p.level,
        hp: p.hp,
        maxHp: p.maxHp,
        baseHp: p.baseHp ?? 40,
        attack: p.attack ?? 12,
        defense: p.defense ?? 8,
        moves: p.movesJson as string[],
        sprite: p.sprite
      });

      let areaData = null;
      let wildPokemonList: any[] = [];

      if (player.currentAreaId) {
        const area = await storage.getArea(player.currentAreaId);
        if (area) {
          areaData = {
            id: area.id,
            areaNumber: area.areaNumber,
            seed: area.seed,
            biome: area.biome,
            minLevel: area.minLevel,
            maxLevel: area.maxLevel,
            isCompleted: area.isCompleted
          };
          const wildList = await storage.getAliveWildPokemonByAreaId(area.id);
          wildPokemonList = wildList.map(w => ({
            id: w.id,
            name: w.name,
            element: w.element,
            rarity: w.rarity,
            level: w.level,
            hp: w.hp,
            maxHp: w.maxHp,
            attack: w.attack,
            defense: w.defense,
            moves: w.movesJson,
            sprite: w.sprite,
            positionX: w.positionX,
            positionY: w.positionY,
            isBoss: w.isBoss,
            isMega: w.isMega,
            survivalTime: w.survivalTime,
            battlesWon: w.battlesWon
          }));
        }
      }
      
      res.json({
        player: {
          id: player.id,
          name: player.name,
          level: player.level,
          position: { x: player.positionX, y: player.positionY },
          money: player.money,
          inventory,
          team: team.map(mapPokemon),
          storageBox: storageBox.map(mapPokemon),
          currentAreaId: player.currentAreaId,
          areasCompleted: player.areasCompleted
        },
        rivals: rivals.map(r => ({
          id: r.id,
          name: r.name,
          level: r.level,
          position: { x: r.positionX, y: r.positionY },
          state: r.state as 'exploring' | 'chasing' | 'battling' | 'idle' | 'training',
          stats: r.statsJson as { wins: number; losses: number; episodes: number },
          team: r.teamJson as any[]
        })),
        area: areaData,
        wildPokemon: wildPokemonList
      });
    } catch (error) {
      console.error("Load game error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.put("/api/game/save", requireAuth, async (req: Request, res: Response) => {
    try {
      const { position, level, money, inventory, team, storageBox, currentAreaId } = req.body;
      
      const player = await storage.getPlayerByUserId(req.session.userId!);
      if (!player) {
        return res.status(404).json({ message: "No player found" });
      }

      const existingPokemon = await storage.getPokemonByPlayerId(player.id);
      const validPokemonIds = new Set(existingPokemon.map(p => p.id));
      
      const teamIds = new Set<string>();
      const storageIds = new Set<string>();
      
      if (team && Array.isArray(team)) {
        team.forEach((mon: any) => {
          if (validPokemonIds.has(mon.id)) teamIds.add(mon.id);
        });
      }
      
      if (storageBox && Array.isArray(storageBox)) {
        storageBox.forEach((mon: any) => {
          if (validPokemonIds.has(mon.id) && !teamIds.has(mon.id)) {
            storageIds.add(mon.id);
          }
        });
      }

      const playerUpdates: any = {
        positionX: position?.x ?? player.positionX,
        positionY: position?.y ?? player.positionY,
        level: level ?? player.level,
        money: money ?? player.money,
        inventoryJson: inventory ?? player.inventoryJson
      };

      if (currentAreaId !== undefined) {
        playerUpdates.currentAreaId = currentAreaId;
      }

      await storage.updatePlayer(player.id, playerUpdates);

      const updatePromises: Promise<any>[] = [];

      if (team && Array.isArray(team)) {
        for (const mon of team) {
          if (!teamIds.has(mon.id)) continue;
          updatePromises.push(storage.updatePokemon(mon.id, {
            level: mon.level,
            hp: mon.hp,
            maxHp: mon.maxHp,
            baseHp: mon.baseHp,
            attack: mon.attack,
            defense: mon.defense,
            isInStorage: false
          }));
        }
      }

      if (storageBox && Array.isArray(storageBox)) {
        for (const mon of storageBox) {
          if (!storageIds.has(mon.id)) continue;
          updatePromises.push(storage.updatePokemon(mon.id, {
            level: mon.level,
            hp: mon.hp,
            maxHp: mon.maxHp,
            baseHp: mon.baseHp,
            attack: mon.attack,
            defense: mon.defense,
            isInStorage: true
          }));
        }
      }

      await Promise.all(updatePromises);

      res.json({ message: "Game saved" });
    } catch (error) {
      console.error("Save game error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.patch("/api/game/inventory", requireAuth, async (req: Request, res: Response) => {
    try {
      const { inventory } = req.body;
      
      const player = await storage.getPlayerByUserId(req.session.userId!);
      if (!player) {
        return res.status(404).json({ message: "No player found" });
      }

      await storage.updatePlayer(player.id, { inventoryJson: inventory });
      
      res.json({ message: "Inventory updated" });
    } catch (error) {
      console.error("Update inventory error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  // ============ RIVAL ROUTES ============

  app.get("/api/rivals", async (req: Request, res: Response) => {
    try {
      const rivals = await storage.getAllRivals();
      res.json(rivals.map(r => ({
        id: r.id,
        name: r.name,
        level: r.level,
        position: { x: r.positionX, y: r.positionY },
        state: r.state,
        stats: r.statsJson,
        team: r.teamJson
      })));
    } catch (error) {
      console.error("Get rivals error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.put("/api/rivals/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { position, level, state, stats, team } = req.body;
      
      const updated = await storage.updateRival(id, {
        positionX: position?.x,
        positionY: position?.y,
        level,
        state,
        statsJson: stats,
        teamJson: team
      });

      if (!updated) {
        return res.status(404).json({ message: "Rival not found" });
      }

      res.json({ message: "Rival updated" });
    } catch (error) {
      console.error("Update rival error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  // ============ BATTLE ROUTES ============

  app.post("/api/battles/log", requireAuth, async (req: Request, res: Response) => {
    try {
      const player = await storage.getPlayerByUserId(req.session.userId!);
      if (!player) {
        return res.status(404).json({ message: "No player found" });
      }

      const parsed = insertBattleSchema.safeParse({
        ...req.body,
        playerId: player.id
      });
      
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid battle data", errors: parsed.error.errors });
      }

      const battle = await storage.createBattle(parsed.data);
      res.status(201).json(battle);
    } catch (error) {
      console.error("Log battle error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.get("/api/battles/history", requireAuth, async (req: Request, res: Response) => {
    try {
      const player = await storage.getPlayerByUserId(req.session.userId!);
      if (!player) {
        return res.status(404).json({ message: "No player found" });
      }

      const limit = parseInt(req.query.limit as string) || 20;
      const battles = await storage.getBattleHistory(player.id, limit);
      
      res.json(battles);
    } catch (error) {
      console.error("Get battle history error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  // ============ SEED DATA ============
  
  app.post("/api/admin/seed-rivals", async (req: Request, res: Response) => {
    try {
      const existingRivals = await storage.getAllRivals();
      if (existingRivals.length > 0) {
        return res.json({ message: "Rivals already exist", count: existingRivals.length });
      }

      await storage.createRival({
        name: 'AlphaZero',
        level: 5,
        positionX: 105 * TILE_SIZE,
        positionY: 105 * TILE_SIZE,
        state: 'exploring',
        statsJson: { wins: 0, losses: 0, episodes: 1 },
        teamJson: [{
          id: 'rival_starter',
          name: 'CounterBot',
          element: 'water',
          level: 5,
          hp: 90,
          maxHp: 90,
          baseHp: 40,
          attack: 12,
          defense: 10,
          moves: ['tackle'],
          sprite: 'water',
          rarity: 'rare'
        }]
      });

      await storage.createRival({
        name: 'DeepMind',
        level: 3,
        positionX: 95 * TILE_SIZE,
        positionY: 95 * TILE_SIZE,
        state: 'exploring',
        statsJson: { wins: 0, losses: 0, episodes: 1 },
        teamJson: [{
          id: 'rival_starter_2',
          name: 'LeafNode',
          element: 'grass',
          level: 3,
          hp: 70,
          maxHp: 70,
          baseHp: 40,
          attack: 10,
          defense: 8,
          moves: ['vine_whip'],
          sprite: 'grass',
          rarity: 'common'
        }]
      });

      res.json({ message: "Rivals seeded", count: 2 });
    } catch (error) {
      console.error("Seed rivals error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  // ============ LOBBY ROUTES ============

  app.post("/api/lobbies", requireAuth, async (req: Request, res: Response) => {
    try {
      const player = await storage.getPlayerByUserId(req.session.userId!);
      if (!player) {
        return res.status(404).json({ message: "No player found" });
      }

      const parsed = insertLobbySchema.safeParse({
        ...req.body,
        hostId: req.session.userId,
        worldSeed: req.body.worldSeed || Math.floor(Math.random() * 1000000)
      });

      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid input", errors: parsed.error.errors });
      }

      const lobby = await storage.createLobby(parsed.data);
      
      await storage.joinLobby(lobby.id, player.id);
      
      res.status(201).json(lobby);
    } catch (error) {
      console.error("Create lobby error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.get("/api/lobbies", async (req: Request, res: Response) => {
    try {
      const lobbies = await storage.getPublicLobbies();
      
      const lobbiesWithPlayerCount = await Promise.all(
        lobbies.map(async (lobby) => {
          const players = await storage.getLobbyPlayers(lobby.id);
          return {
            ...lobby,
            playerCount: players.length
          };
        })
      );
      
      res.json(lobbiesWithPlayerCount);
    } catch (error) {
      console.error("Get lobbies error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.get("/api/lobbies/:id", async (req: Request, res: Response) => {
    try {
      const lobby = await storage.getLobbyById(req.params.id);
      if (!lobby) {
        return res.status(404).json({ message: "Lobby not found" });
      }

      const players = await storage.getLobbyPlayers(lobby.id);
      
      const hostPlayer = await storage.getPlayerByUserId(lobby.hostId);
      const hostPlayerId = hostPlayer?.id;
      
      const playersWithHost = players.map(p => ({
        ...p,
        isHost: p.playerId === hostPlayerId
      }));
      
      res.json({
        ...lobby,
        players: playersWithHost,
        playerCount: players.length
      });
    } catch (error) {
      console.error("Get lobby error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post("/api/lobbies/:id/join", requireAuth, async (req: Request, res: Response) => {
    try {
      const player = await storage.getPlayerByUserId(req.session.userId!);
      if (!player) {
        return res.status(404).json({ message: "No player found" });
      }

      const lobby = await storage.getLobbyById(req.params.id);
      if (!lobby) {
        return res.status(404).json({ message: "Lobby not found" });
      }

      if (lobby.isStarted) {
        return res.status(400).json({ message: "Lobby has already started" });
      }

      const currentPlayers = await storage.getLobbyPlayers(lobby.id);
      
      const alreadyInLobby = currentPlayers.find(p => p.playerId === player.id);
      if (alreadyInLobby) {
        return res.status(400).json({ message: "Already in lobby" });
      }

      if (currentPlayers.length >= lobby.maxPlayers) {
        return res.status(400).json({ message: "Lobby is full" });
      }

      const lobbyPlayer = await storage.joinLobby(lobby.id, player.id);
      res.status(201).json(lobbyPlayer);
    } catch (error) {
      console.error("Join lobby error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post("/api/lobbies/:id/leave", requireAuth, async (req: Request, res: Response) => {
    try {
      const player = await storage.getPlayerByUserId(req.session.userId!);
      if (!player) {
        return res.status(404).json({ message: "No player found" });
      }

      const lobby = await storage.getLobbyById(req.params.id);
      if (!lobby) {
        return res.status(404).json({ message: "Lobby not found" });
      }

      await storage.leaveLobby(lobby.id, player.id);
      
      if (lobby.hostId === req.session.userId) {
        await storage.deleteLobby(lobby.id);
        return res.json({ message: "Left lobby and lobby deleted (you were the host)" });
      }

      res.json({ message: "Left lobby" });
    } catch (error) {
      console.error("Leave lobby error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post("/api/lobbies/:id/ready", requireAuth, async (req: Request, res: Response) => {
    try {
      const player = await storage.getPlayerByUserId(req.session.userId!);
      if (!player) {
        return res.status(404).json({ message: "No player found" });
      }

      const lobby = await storage.getLobbyById(req.params.id);
      if (!lobby) {
        return res.status(404).json({ message: "Lobby not found" });
      }

      if (lobby.isStarted) {
        return res.status(400).json({ message: "Lobby has already started" });
      }

      const currentPlayers = await storage.getLobbyPlayers(lobby.id);
      const playerInLobby = currentPlayers.find(p => p.playerId === player.id);
      
      if (!playerInLobby) {
        return res.status(400).json({ message: "Not in this lobby" });
      }

      const newReadyState = !playerInLobby.isReady;
      await storage.setPlayerReady(lobby.id, player.id, newReadyState);
      
      res.json({ message: "Ready status toggled", isReady: newReadyState });
    } catch (error) {
      console.error("Toggle ready error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post("/api/lobbies/:id/start", requireAuth, async (req: Request, res: Response) => {
    try {
      const lobby = await storage.getLobbyById(req.params.id);
      if (!lobby) {
        return res.status(404).json({ message: "Lobby not found" });
      }

      if (lobby.hostId !== req.session.userId) {
        return res.status(403).json({ message: "Only the host can start the game" });
      }

      if (lobby.isStarted) {
        return res.status(400).json({ message: "Lobby has already started" });
      }

      const players = await storage.getLobbyPlayers(lobby.id);
      
      if (players.length < lobby.maxPlayers) {
        return res.status(400).json({ message: `Need ${lobby.maxPlayers} players to start (currently ${players.length})` });
      }
      
      const hostPlayer = await storage.getPlayerByUserId(lobby.hostId);
      const hostPlayerId = hostPlayer?.id;
      
      const allReady = players.every(p => p.isReady || p.playerId === hostPlayerId);
      if (!allReady) {
        return res.status(400).json({ message: "All players must be ready to start" });
      }

      await storage.startLobby(lobby.id);
      
      res.json({ message: "Game started", worldSeed: lobby.worldSeed });
    } catch (error) {
      console.error("Start lobby error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.delete("/api/lobbies/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const lobby = await storage.getLobbyById(req.params.id);
      if (!lobby) {
        return res.status(404).json({ message: "Lobby not found" });
      }

      if (lobby.hostId !== req.session.userId) {
        return res.status(403).json({ message: "Only the host can delete the lobby" });
      }

      await storage.deleteLobby(lobby.id);
      res.json({ message: "Lobby deleted" });
    } catch (error) {
      console.error("Delete lobby error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  // ============ AREA ROUTES ============

  app.post("/api/areas", requireAuth, async (req: Request, res: Response) => {
    try {
      const player = await storage.getPlayerByUserId(req.session.userId!);
      if (!player) {
        return res.status(404).json({ message: "No player found" });
      }

      const { areaNumber = 1 } = req.body;
      const biome = getBiomeForArea(areaNumber);
      const { minLevel, maxLevel } = getLevelRangeForArea(areaNumber);

      const area = await storage.createArea({
        areaNumber,
        seed: Math.floor(Math.random() * 1000000),
        biome,
        minLevel,
        maxLevel,
        inheritedWeightsJson: null,
        isCompleted: false
      });

      await wildController.initializeArea(area.id);

      await storage.updatePlayer(player.id, { currentAreaId: area.id });

      res.status(201).json({
        id: area.id,
        areaNumber: area.areaNumber,
        seed: area.seed,
        biome: area.biome,
        minLevel: area.minLevel,
        maxLevel: area.maxLevel,
        isCompleted: area.isCompleted
      });
    } catch (error) {
      console.error("Create area error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.get("/api/areas/current", requireAuth, async (req: Request, res: Response) => {
    try {
      const player = await storage.getPlayerByUserId(req.session.userId!);
      if (!player) {
        return res.status(404).json({ message: "No player found" });
      }

      let area;
      if (player.currentAreaId) {
        area = await storage.getArea(player.currentAreaId);
      }

      if (!area) {
        const areaNumber = 1;
        const biome = getBiomeForArea(areaNumber);
        const { minLevel, maxLevel } = getLevelRangeForArea(areaNumber);

        area = await storage.createArea({
          areaNumber,
          seed: Math.floor(Math.random() * 1000000),
          biome,
          minLevel,
          maxLevel,
          inheritedWeightsJson: null,
          isCompleted: false
        });

        await wildController.initializeArea(area.id);
        await storage.updatePlayer(player.id, { currentAreaId: area.id });
      }

      const wildPokemonList = await storage.getAliveWildPokemonByAreaId(area.id);

      res.json({
        area: {
          id: area.id,
          areaNumber: area.areaNumber,
          seed: area.seed,
          biome: area.biome,
          minLevel: area.minLevel,
          maxLevel: area.maxLevel,
          isCompleted: area.isCompleted
        },
        wildPokemon: wildPokemonList.map(w => ({
          id: w.id,
          name: w.name,
          element: w.element,
          rarity: w.rarity,
          level: w.level,
          hp: w.hp,
          maxHp: w.maxHp,
          attack: w.attack,
          defense: w.defense,
          moves: w.movesJson,
          sprite: w.sprite,
          position: { x: w.positionX, y: w.positionY },
          neuralState: w.neuralStateJson,
          isBoss: w.isBoss,
          isMega: w.isMega,
          isAlive: w.isAlive,
          areaId: w.areaId,
          survivalTime: w.survivalTime,
          battlesWon: w.battlesWon
        }))
      });
    } catch (error) {
      console.error("Get current area error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post("/api/areas/next", requireAuth, async (req: Request, res: Response) => {
    try {
      const player = await storage.getPlayerByUserId(req.session.userId!);
      if (!player) {
        return res.status(404).json({ message: "No player found" });
      }

      if (!player.currentAreaId) {
        return res.status(400).json({ message: "No current area" });
      }

      const currentArea = await storage.getArea(player.currentAreaId);
      if (!currentArea) {
        return res.status(404).json({ message: "Current area not found" });
      }

      const mega = await storage.getMegaPokemonByAreaId(currentArea.id);
      if (mega && mega.isAlive) {
        return res.status(400).json({ message: "Mega Pokemon is still alive. Defeat it first to progress." });
      }

      let inheritedWeights: any = null;
      if (mega) {
        inheritedWeights = mega.neuralStateJson;
      }

      await storage.updateArea(currentArea.id, { isCompleted: true });
      wildController.stopArea(currentArea.id);

      const newAreaNumber = currentArea.areaNumber + 1;
      const biome = getBiomeForArea(newAreaNumber);
      const { minLevel, maxLevel } = getLevelRangeForArea(newAreaNumber);

      const newArea = await storage.createArea({
        areaNumber: newAreaNumber,
        seed: Math.floor(Math.random() * 1000000),
        biome,
        minLevel,
        maxLevel,
        inheritedWeightsJson: inheritedWeights as Record<string, unknown> | null,
        isCompleted: false
      });

      await wildController.initializeArea(newArea.id, inheritedWeights as any);

      await storage.updatePlayer(player.id, {
        currentAreaId: newArea.id,
        areasCompleted: (player.areasCompleted || 0) + 1
      });

      const wildPokemonList = await storage.getAliveWildPokemonByAreaId(newArea.id);

      res.json({
        area: {
          id: newArea.id,
          areaNumber: newArea.areaNumber,
          seed: newArea.seed,
          biome: newArea.biome,
          minLevel: newArea.minLevel,
          maxLevel: newArea.maxLevel,
          isCompleted: newArea.isCompleted
        },
        wildPokemon: wildPokemonList.map(w => ({
          id: w.id,
          name: w.name,
          element: w.element,
          rarity: w.rarity,
          level: w.level,
          hp: w.hp,
          maxHp: w.maxHp,
          attack: w.attack,
          defense: w.defense,
          moves: w.movesJson,
          sprite: w.sprite,
          position: { x: w.positionX, y: w.positionY },
          neuralState: w.neuralStateJson,
          isBoss: w.isBoss,
          isMega: w.isMega,
          isAlive: w.isAlive,
          areaId: w.areaId,
          survivalTime: w.survivalTime,
          battlesWon: w.battlesWon
        })),
        areasCompleted: (player.areasCompleted || 0) + 1
      });
    } catch (error) {
      console.error("Progress to next area error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  // ============ WILD POKEMON ROUTES ============

  app.get("/api/wild/:areaId", async (req: Request, res: Response) => {
    try {
      const { areaId } = req.params;
      
      const area = await storage.getArea(areaId);
      if (!area) {
        return res.status(404).json({ message: "Area not found" });
      }

      const wildPokemonList = await storage.getAliveWildPokemonByAreaId(areaId);

      res.json(wildPokemonList.map(w => ({
        id: w.id,
        name: w.name,
        element: w.element,
        rarity: w.rarity,
        level: w.level,
        hp: w.hp,
        maxHp: w.maxHp,
        attack: w.attack,
        defense: w.defense,
        moves: w.movesJson,
        sprite: w.sprite,
        position: { x: w.positionX, y: w.positionY },
        neuralState: w.neuralStateJson,
        isBoss: w.isBoss,
        isMega: w.isMega,
        isAlive: w.isAlive,
        areaId: w.areaId,
        survivalTime: w.survivalTime,
        battlesWon: w.battlesWon
      })));
    } catch (error) {
      console.error("Get wild Pokemon error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.get("/api/wild/:areaId/mega", async (req: Request, res: Response) => {
    try {
      const { areaId } = req.params;
      
      const area = await storage.getArea(areaId);
      if (!area) {
        return res.status(404).json({ message: "Area not found" });
      }

      const mega = await storage.getMegaPokemonByAreaId(areaId);

      if (!mega) {
        return res.json(null);
      }

      res.json({
        id: mega.id,
        name: mega.name,
        element: mega.element,
        rarity: mega.rarity,
        level: mega.level,
        hp: mega.hp,
        maxHp: mega.maxHp,
        attack: mega.attack,
        defense: mega.defense,
        moves: mega.movesJson,
        sprite: mega.sprite,
        position: { x: mega.positionX, y: mega.positionY },
        neuralState: mega.neuralStateJson,
        isBoss: mega.isBoss,
        isMega: mega.isMega,
        isAlive: mega.isAlive,
        areaId: mega.areaId,
        survivalTime: mega.survivalTime,
        battlesWon: mega.battlesWon
      });
    } catch (error) {
      console.error("Get mega Pokemon error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post("/api/wild/:id/battle", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      
      const player = await storage.getPlayerByUserId(req.session.userId!);
      if (!player) {
        return res.status(404).json({ message: "No player found" });
      }

      const wildPokemonList = await storage.getWildPokemonByAreaId(player.currentAreaId || '');
      const wild = wildPokemonList.find(w => w.id === id);

      if (!wild) {
        return res.status(404).json({ message: "Wild Pokemon not found" });
      }

      if (!wild.isAlive) {
        return res.status(400).json({ message: "Wild Pokemon is already defeated" });
      }

      res.json({
        id: wild.id,
        name: wild.name,
        element: wild.element,
        rarity: wild.rarity,
        level: wild.level,
        hp: wild.hp,
        maxHp: wild.maxHp,
        attack: wild.attack,
        defense: wild.defense,
        moves: wild.movesJson,
        sprite: wild.sprite,
        position: { x: wild.positionX, y: wild.positionY },
        neuralState: wild.neuralStateJson,
        isBoss: wild.isBoss,
        isMega: wild.isMega,
        isAlive: wild.isAlive,
        areaId: wild.areaId,
        survivalTime: wild.survivalTime,
        battlesWon: wild.battlesWon
      });
    } catch (error) {
      console.error("Start battle error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post("/api/wild/:id/defeat", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { captured } = req.body;
      
      const player = await storage.getPlayerByUserId(req.session.userId!);
      if (!player) {
        return res.status(404).json({ message: "No player found" });
      }

      const wildPokemonList = await storage.getWildPokemonByAreaId(player.currentAreaId || '');
      const wild = wildPokemonList.find(w => w.id === id);

      if (!wild) {
        return res.status(404).json({ message: "Wild Pokemon not found" });
      }

      if (!wild.isAlive) {
        return res.status(400).json({ message: "Wild Pokemon is already defeated" });
      }

      const wasMega = wild.isMega;

      await storage.updateWildPokemon(id, { isAlive: false, hp: 0 });

      let capturedPokemon = null;
      if (captured) {
        const newPokemon = await storage.createPokemon({
          playerId: player.id,
          name: wild.name,
          element: wild.element,
          rarity: wild.rarity,
          level: wild.level,
          hp: wild.maxHp,
          maxHp: wild.maxHp,
          baseHp: Math.floor(wild.maxHp / (1 + (wild.level - 1) * 0.01)),
          attack: wild.attack,
          defense: wild.defense,
          movesJson: wild.movesJson as string[],
          sprite: wild.sprite,
          isInStorage: true
        });
        capturedPokemon = {
          id: newPokemon.id,
          name: newPokemon.name,
          element: newPokemon.element,
          rarity: newPokemon.rarity,
          level: newPokemon.level,
          hp: newPokemon.hp,
          maxHp: newPokemon.maxHp,
          attack: newPokemon.attack,
          defense: newPokemon.defense,
          moves: newPokemon.movesJson,
          sprite: newPokemon.sprite
        };
      }

      let canProgress = false;
      if (wasMega && player.currentAreaId) {
        const area = await storage.getArea(player.currentAreaId);
        if (area) {
          canProgress = true;
        }
      }

      res.json({
        message: "Wild Pokemon defeated",
        wasMega,
        canProgress,
        capturedPokemon
      });
    } catch (error) {
      console.error("Defeat wild Pokemon error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  return httpServer;
}
