import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, serial, timestamp, jsonb, boolean, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

export const statusEffects = ['none', 'paralysis', 'burn', 'poison', 'frozen', 'sleep'] as const;
export type StatusEffect = typeof statusEffects[number];

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const worlds = pgTable("worlds", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  hostId: varchar("host_id").references(() => users.id).notNull(),
  name: text("name").notNull(),
  mode: text("mode").notNull().default('single'),
  maxPlayers: integer("max_players").notNull().default(1),
  seed: integer("seed").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const players = pgTable("players", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  worldId: varchar("world_id").references(() => worlds.id),
  currentAreaId: varchar("current_area_id"),
  name: text("name").notNull(),
  level: integer("level").notNull().default(1),
  positionX: integer("position_x").notNull().default(3200),
  positionY: integer("position_y").notNull().default(3200),
  money: integer("money").notNull().default(50),
  inventoryJson: jsonb("inventory_json").notNull().default({ captureDevices: 2, potions: 1, oranBerries: 0, sitrusBerries: 0, powerChips: 0, shieldChips: 0 }),
  areasCompleted: integer("areas_completed").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const pokemon = pgTable("pokemon", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  playerId: varchar("player_id").references(() => players.id, { onDelete: 'cascade' }).notNull(),
  name: text("name").notNull(),
  element: text("element").notNull(),
  rarity: text("rarity").notNull(),
  level: integer("level").notNull().default(1),
  hp: integer("hp").notNull().default(100),
  maxHp: integer("max_hp").notNull().default(100),
  baseHp: integer("base_hp").notNull().default(40),
  attack: integer("attack").notNull().default(12),
  defense: integer("defense").notNull().default(8),
  movesJson: jsonb("moves_json").notNull().default([]),
  sprite: text("sprite").notNull(),
  isInStorage: boolean("is_in_storage").notNull().default(false),
  baseStatsJson: jsonb("base_stats_json").notNull().default({ hp: 40, attack: 12, defense: 8 }),
  ivStatsJson: jsonb("iv_stats_json").notNull().default({ hp: 0, attack: 0, defense: 0 }),
  statusEffect: text("status_effect").notNull().default('none'),
  statusTurns: integer("status_turns").notNull().default(0),
});

export const rivals = pgTable("rivals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  worldId: varchar("world_id").references(() => worlds.id),
  playerId: varchar("player_id").references(() => players.id),
  name: text("name").notNull(),
  level: integer("level").notNull().default(5),
  positionX: integer("position_x").notNull(),
  positionY: integer("position_y").notNull(),
  state: text("state").notNull().default('exploring'),
  statsJson: jsonb("stats_json").notNull().default({ wins: 0, losses: 0, episodes: 1 }),
  teamJson: jsonb("team_json").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const battles = pgTable("battles", {
  id: serial("id").primaryKey(),
  playerId: varchar("player_id").references(() => players.id).notNull(),
  rivalId: varchar("rival_id").references(() => rivals.id).notNull(),
  winner: text("winner").notNull(), // 'player' | 'rival' | 'escape'
  reward: integer("reward").default(0),
  battleDataJson: jsonb("battle_data_json"), // Store moves, damage logs for training
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const lobbies = pgTable('lobbies', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  hostId: varchar('host_id').references(() => users.id).notNull(),
  worldSeed: integer('world_seed').notNull(),
  maxPlayers: integer('max_players').default(6).notNull(),
  isPublic: boolean('is_public').default(true).notNull(),
  isStarted: boolean('is_started').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const lobbyPlayers = pgTable('lobby_players', {
  id: uuid('id').defaultRandom().primaryKey(),
  lobbyId: uuid('lobby_id').references(() => lobbies.id, { onDelete: 'cascade' }).notNull(),
  playerId: varchar('player_id').references(() => players.id, { onDelete: 'cascade' }).notNull(),
  isReady: boolean('is_ready').default(false).notNull(),
  isAlive: boolean('is_alive').default(true).notNull(),
  joinedAt: timestamp('joined_at').defaultNow().notNull(),
});

export const areas = pgTable('areas', {
  id: varchar('id').primaryKey().default(sql`gen_random_uuid()`),
  areaNumber: integer('area_number').notNull().default(1),
  seed: integer('seed').notNull(),
  biome: text('biome').notNull().default('grassland'),
  minLevel: integer('min_level').notNull().default(1),
  maxLevel: integer('max_level').notNull().default(2),
  inheritedWeightsJson: jsonb('inherited_weights_json'),
  isCompleted: boolean('is_completed').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const wildPokemon = pgTable('wild_pokemon', {
  id: varchar('id').primaryKey().default(sql`gen_random_uuid()`),
  areaId: varchar('area_id').references(() => areas.id, { onDelete: 'cascade' }).notNull(),
  name: text('name').notNull(),
  element: text('element').notNull(),
  rarity: text('rarity').notNull().default('common'),
  level: integer('level').notNull().default(1),
  hp: integer('hp').notNull().default(100),
  maxHp: integer('max_hp').notNull().default(100),
  attack: integer('attack').notNull().default(12),
  defense: integer('defense').notNull().default(8),
  movesJson: jsonb('moves_json').notNull().default([]),
  sprite: text('sprite').notNull(),
  positionX: integer('position_x').notNull(),
  positionY: integer('position_y').notNull(),
  neuralStateJson: jsonb('neural_state_json').notNull().default({}),
  survivalTime: integer('survival_time').notNull().default(0),
  battlesWon: integer('battles_won').notNull().default(0),
  isBoss: boolean('is_boss').notNull().default(false),
  isMega: boolean('is_mega').notNull().default(false),
  isAlive: boolean('is_alive').notNull().default(true),
  lastUpdateAt: timestamp('last_update_at').notNull().defaultNow(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  baseStatsJson: jsonb('base_stats_json').notNull().default({ hp: 40, attack: 12, defense: 8 }),
  ivStatsJson: jsonb('iv_stats_json').notNull().default({ hp: 0, attack: 0, defense: 0 }),
  statusEffect: text('status_effect').notNull().default('none'),
  statusTurns: integer('status_turns').notNull().default(0),
});

export const moves = pgTable("moves", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 50 }).notNull(),
  element: varchar("element", { length: 20 }).notNull(),
  basePower: integer("base_power").notNull().default(5),
  accuracy: integer("accuracy").notNull().default(100),
  effectType: varchar("effect_type", { length: 20 }),
  effectName: varchar("effect_name", { length: 20 }),
  effectChance: integer("effect_chance").default(0),
  levelRequirement: integer("level_requirement").notNull().default(1),
  description: text("description"),
});

export const species = pgTable("species", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 50 }).notNull().unique(),
  element: varchar("element", { length: 20 }).notNull(),
  rarity: varchar("rarity", { length: 20 }).notNull(),
  baseHp: integer("base_hp").notNull(),
  baseAttack: integer("base_attack").notNull(),
  baseDefense: integer("base_defense").notNull(),
  spriteBase: varchar("sprite_base", { length: 50 }).notNull(),
  spriteVariant: integer("sprite_variant").default(0),
  isLegendaryDragon: boolean("is_legendary_dragon").default(false),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertWorldSchema = createInsertSchema(worlds).omit({ id: true, createdAt: true });
export const insertPlayerSchema = createInsertSchema(players).omit({ id: true, createdAt: true, updatedAt: true });
export const insertPokemonSchema = createInsertSchema(pokemon).omit({ id: true });
export const insertRivalSchema = createInsertSchema(rivals).omit({ id: true, createdAt: true });
export const insertBattleSchema = createInsertSchema(battles).omit({ id: true, createdAt: true });
export const insertLobbySchema = createInsertSchema(lobbies).omit({ id: true, createdAt: true });
export const insertLobbyPlayerSchema = createInsertSchema(lobbyPlayers).omit({ id: true, joinedAt: true });
export const insertAreaSchema = createInsertSchema(areas).omit({ id: true, createdAt: true });
export const insertWildPokemonSchema = createInsertSchema(wildPokemon).omit({ id: true, createdAt: true, lastUpdateAt: true });
export const insertMoveSchema = createInsertSchema(moves).omit({ id: true });
export const insertSpeciesSchema = createInsertSchema(species).omit({ id: true });

// Update schemas
export const updateWorldSchema = insertWorldSchema.partial();
export const updatePlayerSchema = insertPlayerSchema.partial();
export const updateRivalSchema = insertRivalSchema.partial();
export const updateAreaSchema = insertAreaSchema.partial();
export const updateWildPokemonSchema = insertWildPokemonSchema.partial();
export const updateMoveSchema = insertMoveSchema.partial();
export const updateSpeciesSchema = insertSpeciesSchema.partial();

// Select types
export type User = typeof users.$inferSelect;
export type World = typeof worlds.$inferSelect;
export type Player = typeof players.$inferSelect;
export type Pokemon = typeof pokemon.$inferSelect;
export type Rival = typeof rivals.$inferSelect;
export type Battle = typeof battles.$inferSelect;
export type Lobby = typeof lobbies.$inferSelect;
export type LobbyPlayer = typeof lobbyPlayers.$inferSelect;
export type Area = typeof areas.$inferSelect;
export type WildPokemon = typeof wildPokemon.$inferSelect;
export type Move = typeof moves.$inferSelect;
export type Species = typeof species.$inferSelect;

// Insert types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertWorld = z.infer<typeof insertWorldSchema>;
export type InsertPlayer = z.infer<typeof insertPlayerSchema>;
export type InsertPokemon = z.infer<typeof insertPokemonSchema>;
export type InsertRival = z.infer<typeof insertRivalSchema>;
export type InsertBattle = z.infer<typeof insertBattleSchema>;
export type InsertLobby = z.infer<typeof insertLobbySchema>;
export type InsertLobbyPlayer = z.infer<typeof insertLobbyPlayerSchema>;
export type InsertArea = z.infer<typeof insertAreaSchema>;
export type InsertWildPokemon = z.infer<typeof insertWildPokemonSchema>;
export type InsertMove = z.infer<typeof insertMoveSchema>;
export type InsertSpecies = z.infer<typeof insertSpeciesSchema>;

// Update types
export type UpdateWorld = z.infer<typeof updateWorldSchema>;
export type UpdatePlayer = z.infer<typeof updatePlayerSchema>;
export type UpdateRival = z.infer<typeof updateRivalSchema>;
export type UpdateArea = z.infer<typeof updateAreaSchema>;
export type UpdateWildPokemon = z.infer<typeof updateWildPokemonSchema>;
export type UpdateMove = z.infer<typeof updateMoveSchema>;
export type UpdateSpecies = z.infer<typeof updateSpeciesSchema>;
