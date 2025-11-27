import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { eq, and, desc } from "drizzle-orm";
import { 
  users, players, pokemon, rivals, battles, worlds, lobbies, lobbyPlayers, areas, wildPokemon,
  type User, type Player, type Pokemon, type Rival, type Battle, type World, type Lobby, type LobbyPlayer, type Area, type WildPokemon,
  type InsertUser, type InsertPlayer, type InsertPokemon, type InsertRival, type InsertBattle, type InsertWorld, type InsertLobby, type InsertLobbyPlayer, type InsertArea, type InsertWildPokemon,
  type UpdatePlayer, type UpdateRival, type UpdateWorld, type UpdateArea, type UpdateWildPokemon
} from "@shared/schema";

// Database connection
const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql);

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  createUserWithPlayer(
    user: InsertUser, 
    player: Omit<InsertPlayer, 'userId'>, 
    starterPokemon: Omit<InsertPokemon, 'playerId'>
  ): Promise<{ user: User; player: Player; pokemon: Pokemon }>;
  
  createUserWithPlayerNoStarter(
    user: InsertUser, 
    player: Omit<InsertPlayer, 'userId'>
  ): Promise<{ user: User; player: Player }>;
  
  // World methods
  getWorld(id: string): Promise<World | undefined>;
  getWorldsByHostId(hostId: string): Promise<World[]>;
  createWorld(world: InsertWorld): Promise<World>;
  updateWorld(id: string, data: UpdateWorld): Promise<World | undefined>;
  deleteWorld(id: string): Promise<void>;
  
  // Player methods
  getPlayer(id: string): Promise<Player | undefined>;
  getPlayerByUserId(userId: string): Promise<Player | undefined>;
  getPlayersByWorldId(worldId: string): Promise<Player[]>;
  createPlayer(player: InsertPlayer): Promise<Player>;
  updatePlayer(id: string, data: UpdatePlayer): Promise<Player | undefined>;
  
  // Pokemon methods
  getPokemonByPlayerId(playerId: string): Promise<Pokemon[]>;
  createPokemon(pokemon: InsertPokemon): Promise<Pokemon>;
  updatePokemon(id: string, data: Partial<InsertPokemon>): Promise<Pokemon | undefined>;
  setAllPokemonToStorage(playerId: string): Promise<void>;
  
  // Rival methods
  getAllRivals(): Promise<Rival[]>;
  getRivalsByWorldId(worldId: string): Promise<Rival[]>;
  getRivalByPlayerId(playerId: string): Promise<Rival | undefined>;
  getRival(id: string): Promise<Rival | undefined>;
  createRival(rival: InsertRival): Promise<Rival>;
  updateRival(id: string, data: UpdateRival): Promise<Rival | undefined>;
  
  // Battle methods
  createBattle(battle: InsertBattle): Promise<Battle>;
  getBattleHistory(playerId: string, limit?: number): Promise<Battle[]>;
  
  // Lobby methods
  createLobby(data: InsertLobby): Promise<Lobby>;
  getPublicLobbies(): Promise<Lobby[]>;
  getLobbyById(id: string): Promise<Lobby | null>;
  getLobbyPlayers(lobbyId: string): Promise<LobbyPlayer[]>;
  joinLobby(lobbyId: string, playerId: string): Promise<LobbyPlayer>;
  leaveLobby(lobbyId: string, playerId: string): Promise<void>;
  setPlayerReady(lobbyId: string, playerId: string, isReady: boolean): Promise<void>;
  startLobby(lobbyId: string): Promise<void>;
  deleteLobby(id: string): Promise<void>;
  
  // Area methods
  createArea(area: InsertArea): Promise<Area>;
  getArea(id: string): Promise<Area | undefined>;
  getAreaByNumber(areaNumber: number): Promise<Area | undefined>;
  updateArea(id: string, data: UpdateArea): Promise<Area | undefined>;
  
  // Wild Pokemon methods
  createWildPokemon(wild: InsertWildPokemon): Promise<WildPokemon>;
  getWildPokemonByAreaId(areaId: string): Promise<WildPokemon[]>;
  getAliveWildPokemonByAreaId(areaId: string): Promise<WildPokemon[]>;
  updateWildPokemon(id: string, data: UpdateWildPokemon): Promise<WildPokemon | undefined>;
  deleteWildPokemon(id: string): Promise<void>;
  getMegaPokemonByAreaId(areaId: string): Promise<WildPokemon | undefined>;
}

export class DrizzleStorage implements IStorage {
  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username));
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  // World methods
  async getWorld(id: string): Promise<World | undefined> {
    const result = await db.select().from(worlds).where(eq(worlds.id, id));
    return result[0];
  }

  async getWorldsByHostId(hostId: string): Promise<World[]> {
    return await db.select().from(worlds).where(eq(worlds.hostId, hostId));
  }

  async createWorld(insertWorld: InsertWorld): Promise<World> {
    const result = await db.insert(worlds).values(insertWorld).returning();
    return result[0];
  }

  async updateWorld(id: string, data: UpdateWorld): Promise<World | undefined> {
    const result = await db.update(worlds).set(data).where(eq(worlds.id, id)).returning();
    return result[0];
  }

  async deleteWorld(id: string): Promise<void> {
    await db.delete(worlds).where(eq(worlds.id, id));
  }

  async createUserWithPlayer(
    insertUser: InsertUser, 
    playerData: Omit<InsertPlayer, 'userId'>, 
    starterPokemon: Omit<InsertPokemon, 'playerId'>
  ): Promise<{ user: User; player: Player; pokemon: Pokemon }> {
    let createdUser: User | undefined;
    let createdPlayer: Player | undefined;
    
    try {
      const userResult = await db.insert(users).values(insertUser).returning();
      createdUser = userResult[0];

      const playerResult = await db.insert(players).values({
        ...playerData,
        userId: createdUser.id
      }).returning();
      createdPlayer = playerResult[0];

      const pokemonResult = await db.insert(pokemon).values({
        ...starterPokemon,
        playerId: createdPlayer.id
      }).returning();
      const createdPokemon = pokemonResult[0];

      return { user: createdUser, player: createdPlayer, pokemon: createdPokemon };
    } catch (error) {
      if (createdPlayer) {
        await db.delete(players).where(eq(players.id, createdPlayer.id)).catch(() => {});
      }
      if (createdUser) {
        await db.delete(users).where(eq(users.id, createdUser.id)).catch(() => {});
      }
      throw error;
    }
  }

  async createUserWithPlayerNoStarter(
    insertUser: InsertUser, 
    playerData: Omit<InsertPlayer, 'userId'>
  ): Promise<{ user: User; player: Player }> {
    let createdUser: User | undefined;
    
    try {
      const userResult = await db.insert(users).values(insertUser).returning();
      createdUser = userResult[0];

      const playerResult = await db.insert(players).values({
        ...playerData,
        userId: createdUser.id
      }).returning();
      const createdPlayer = playerResult[0];

      return { user: createdUser, player: createdPlayer };
    } catch (error) {
      if (createdUser) {
        await db.delete(users).where(eq(users.id, createdUser.id)).catch(() => {});
      }
      throw error;
    }
  }

  // Player methods
  async getPlayer(id: string): Promise<Player | undefined> {
    const result = await db.select().from(players).where(eq(players.id, id));
    return result[0];
  }

  async getPlayerByUserId(userId: string): Promise<Player | undefined> {
    const result = await db.select().from(players).where(eq(players.userId, userId));
    return result[0];
  }

  async getPlayersByWorldId(worldId: string): Promise<Player[]> {
    return await db.select().from(players).where(eq(players.worldId, worldId));
  }

  async createPlayer(insertPlayer: InsertPlayer): Promise<Player> {
    const result = await db.insert(players).values(insertPlayer).returning();
    return result[0];
  }

  async updatePlayer(id: string, data: UpdatePlayer): Promise<Player | undefined> {
    const result = await db.update(players)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(players.id, id))
      .returning();
    return result[0];
  }

  // Pokemon methods
  async getPokemonByPlayerId(playerId: string): Promise<Pokemon[]> {
    return await db.select().from(pokemon).where(eq(pokemon.playerId, playerId));
  }

  async createPokemon(insertPokemon: InsertPokemon): Promise<Pokemon> {
    const result = await db.insert(pokemon).values(insertPokemon).returning();
    return result[0];
  }

  async updatePokemon(id: string, data: Partial<InsertPokemon>): Promise<Pokemon | undefined> {
    const result = await db.update(pokemon)
      .set(data)
      .where(eq(pokemon.id, id))
      .returning();
    return result[0];
  }

  async setAllPokemonToStorage(playerId: string): Promise<void> {
    await db.update(pokemon)
      .set({ isInStorage: true })
      .where(eq(pokemon.playerId, playerId));
  }

  // Rival methods
  async getAllRivals(): Promise<Rival[]> {
    return await db.select().from(rivals);
  }

  async getRivalsByWorldId(worldId: string): Promise<Rival[]> {
    return await db.select().from(rivals).where(eq(rivals.worldId, worldId));
  }

  async getRivalByPlayerId(playerId: string): Promise<Rival | undefined> {
    const result = await db.select().from(rivals).where(eq(rivals.playerId, playerId));
    return result[0];
  }

  async getRival(id: string): Promise<Rival | undefined> {
    const result = await db.select().from(rivals).where(eq(rivals.id, id));
    return result[0];
  }

  async createRival(insertRival: InsertRival): Promise<Rival> {
    const result = await db.insert(rivals).values(insertRival).returning();
    return result[0];
  }

  async updateRival(id: string, data: UpdateRival): Promise<Rival | undefined> {
    const result = await db.update(rivals)
      .set(data)
      .where(eq(rivals.id, id))
      .returning();
    return result[0];
  }

  // Battle methods
  async createBattle(insertBattle: InsertBattle): Promise<Battle> {
    const result = await db.insert(battles).values(insertBattle).returning();
    return result[0];
  }

  async getBattleHistory(playerId: string, limit: number = 20): Promise<Battle[]> {
    return await db.select()
      .from(battles)
      .where(eq(battles.playerId, playerId))
      .orderBy(battles.createdAt)
      .limit(limit);
  }

  // Lobby methods
  async createLobby(data: InsertLobby): Promise<Lobby> {
    const result = await db.insert(lobbies).values(data).returning();
    return result[0];
  }

  async getPublicLobbies(): Promise<Lobby[]> {
    return await db.select().from(lobbies).where(and(eq(lobbies.isPublic, true), eq(lobbies.isStarted, false)));
  }

  async getLobbyById(id: string): Promise<Lobby | null> {
    const result = await db.select().from(lobbies).where(eq(lobbies.id, id));
    return result[0] || null;
  }

  async getLobbyPlayers(lobbyId: string): Promise<LobbyPlayer[]> {
    return await db.select().from(lobbyPlayers).where(eq(lobbyPlayers.lobbyId, lobbyId));
  }

  async joinLobby(lobbyId: string, playerId: string): Promise<LobbyPlayer> {
    const result = await db.insert(lobbyPlayers).values({
      lobbyId,
      playerId,
      isReady: false,
      isAlive: true
    }).returning();
    return result[0];
  }

  async leaveLobby(lobbyId: string, playerId: string): Promise<void> {
    await db.delete(lobbyPlayers).where(and(eq(lobbyPlayers.lobbyId, lobbyId), eq(lobbyPlayers.playerId, playerId)));
  }

  async setPlayerReady(lobbyId: string, playerId: string, isReady: boolean): Promise<void> {
    await db.update(lobbyPlayers)
      .set({ isReady })
      .where(and(eq(lobbyPlayers.lobbyId, lobbyId), eq(lobbyPlayers.playerId, playerId)));
  }

  async startLobby(lobbyId: string): Promise<void> {
    await db.update(lobbies).set({ isStarted: true }).where(eq(lobbies.id, lobbyId));
  }

  async deleteLobby(id: string): Promise<void> {
    await db.delete(lobbies).where(eq(lobbies.id, id));
  }

  // Area methods
  async createArea(insertArea: InsertArea): Promise<Area> {
    const result = await db.insert(areas).values(insertArea).returning();
    return result[0];
  }

  async getArea(id: string): Promise<Area | undefined> {
    const result = await db.select().from(areas).where(eq(areas.id, id));
    return result[0];
  }

  async getAreaByNumber(areaNumber: number): Promise<Area | undefined> {
    const result = await db.select().from(areas).where(eq(areas.areaNumber, areaNumber));
    return result[0];
  }

  async updateArea(id: string, data: UpdateArea): Promise<Area | undefined> {
    const result = await db.update(areas)
      .set(data)
      .where(eq(areas.id, id))
      .returning();
    return result[0];
  }

  // Wild Pokemon methods
  async createWildPokemon(insertWild: InsertWildPokemon): Promise<WildPokemon> {
    const result = await db.insert(wildPokemon).values(insertWild).returning();
    return result[0];
  }

  async getWildPokemonByAreaId(areaId: string): Promise<WildPokemon[]> {
    return await db.select().from(wildPokemon).where(eq(wildPokemon.areaId, areaId));
  }

  async getAliveWildPokemonByAreaId(areaId: string): Promise<WildPokemon[]> {
    return await db.select()
      .from(wildPokemon)
      .where(and(eq(wildPokemon.areaId, areaId), eq(wildPokemon.isAlive, true)));
  }

  async updateWildPokemon(id: string, data: UpdateWildPokemon): Promise<WildPokemon | undefined> {
    const result = await db.update(wildPokemon)
      .set({ ...data, lastUpdateAt: new Date() })
      .where(eq(wildPokemon.id, id))
      .returning();
    return result[0];
  }

  async deleteWildPokemon(id: string): Promise<void> {
    await db.delete(wildPokemon).where(eq(wildPokemon.id, id));
  }

  async getMegaPokemonByAreaId(areaId: string): Promise<WildPokemon | undefined> {
    const result = await db.select()
      .from(wildPokemon)
      .where(and(eq(wildPokemon.areaId, areaId), eq(wildPokemon.isMega, true), eq(wildPokemon.isAlive, true)));
    return result[0];
  }
}

export const storage = new DrizzleStorage();
