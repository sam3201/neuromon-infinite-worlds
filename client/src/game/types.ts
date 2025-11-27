export type Position = { x: number; y: number };
export type PixelPosition = { x: number; y: number };

export type TileType = 'grass' | 'water' | 'forest' | 'mountain' | 'city' | 'sand' | 'center' | 'cave' | 'volcano' | 'crystal' | 'storm';

export interface Tile {
  x: number;
  y: number;
  type: TileType;
  collision: boolean;
  variant?: number;
}

export interface Entity {
  id: string;
  type: 'player' | 'rival' | 'monster' | 'wild';
  position: PixelPosition;
  targetPosition: PixelPosition;
  direction: 'up' | 'down' | 'left' | 'right';
  isMoving: boolean;
  sprite: string;
}

export interface Player extends Entity {
  name: string;
  level: number;
  team: Pokemon[];
  storageBox: Pokemon[];
  money: number;
  inventory: {
    captureDevices: number;
    potions: number;
    oranBerries: number;
    sitrusBerries: number;
    powerChips: number;
    shieldChips: number;
  };
  hasSelectedStarter?: boolean;
  isSpectator?: boolean;
  isGameOver?: boolean;
}

export interface Rival extends Entity {
  name: string;
  level: number;
  team: Pokemon[];
  state: 'exploring' | 'chasing' | 'battling' | 'idle' | 'training';
  stats: {
    wins: number;
    losses: number;
    episodes: number;
  };
  trainingProgress?: number;
  neuralState?: NeuralState;
}

export type ElementType = 'fire' | 'water' | 'grass' | 'wind' | 'electric' | 'earth' | 'plasma' | 'dragon';

export type RarityType = 'common' | 'uncommon' | 'rare' | 'legendary';

export type StatusEffect = 'none' | 'paralysis' | 'burn' | 'poison' | 'frozen' | 'sleep';

export interface StatusState {
  effect: StatusEffect;
  turnsRemaining: number;
}

export interface BaseStats {
  hp: number;
  attack: number;
  defense: number;
}

export interface IVStats {
  hp: number;
  attack: number;
  defense: number;
}

export interface Move {
  id: number;
  name: string;
  element: ElementType;
  basePower: number;
  accuracy: number;
  effectType?: 'status' | 'buff' | 'debuff' | 'heal';
  effectName?: StatusEffect;
  effectChance: number;
  levelRequirement: number;
  description?: string;
}

export interface Pokemon {
  id: string;
  name: string;
  element: ElementType;
  rarity: RarityType;
  level: number;
  hp: number;
  maxHp: number;
  baseHp: number;
  attack: number;
  defense: number;
  moves: string[];
  sprite: string;
  spriteVariant?: number;
  isLegendary?: boolean;
  baseStats?: BaseStats;
  ivStats?: IVStats;
  statusEffect?: StatusEffect;
  statusTurns?: number;
}

export interface Species {
  id: number;
  name: string;
  element: ElementType;
  rarity: RarityType;
  baseHp: number;
  baseAttack: number;
  baseDefense: number;
  spriteBase: string;
  spriteVariant: number;
  isLegendaryDragon: boolean;
}

export const RARITY_MAX_STATS = {
  common: 30,
  uncommon: 40,
  rare: 50,
  legendary: 75
} as const;

export interface Item {
  id: string;
  name: string;
  type: 'berry' | 'stat_boost';
  effect: {
    stat?: 'attack' | 'defense' | 'hp';
    value: number;
  };
  description: string;
}

export interface BattleState {
  playerMon: Pokemon;
  rivalMon: Pokemon;
  turn: 'player' | 'rival';
  log: string[];
  isOver: boolean;
  winner?: 'player' | 'rival';
}

export interface StarterOption {
  id: string;
  name: string;
  element: ElementType;
  description: string;
  sprite: string;
}

export interface NeuralState {
  weights: number[][];
  biases: number[];
  learningRate: number;
  generation: number;
}

export interface WildPokemon extends Entity {
  type: 'monster';
  name: string;
  element: ElementType;
  rarity: RarityType;
  level: number;
  hp: number;
  maxHp: number;
  attack: number;
  defense: number;
  moves: string[];
  sprite: string;
  spriteVariant?: number;
  neuralState: NeuralState;
  survivalTime: number;
  battlesWon: number;
  isBoss: boolean;
  isMega: boolean;
  isAlive: boolean;
  areaId: string;
  baseStats?: BaseStats;
  ivStats?: IVStats;
  statusEffect?: StatusEffect;
  statusTurns?: number;
}

export type BiomeType = 'grassland' | 'forest' | 'desert' | 'volcanic' | 'crystal' | 'storm' | 'aquatic';

export interface Area {
  id: string;
  areaNumber: number;
  seed: number;
  biome: BiomeType;
  minLevel: number;
  maxLevel: number;
  inheritedWeights?: NeuralState;
  isCompleted: boolean;
  wildPokemon: WildPokemon[];
  megaId?: string;
}

export interface AreaState {
  currentArea: Area | null;
  areasCompleted: number;
  isTransitioning: boolean;
}
