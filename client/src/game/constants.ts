import { ElementType, Move, StarterOption, Item } from './types';

export const TILE_SIZE = 64;
export const CHUNK_SIZE = 16;
export const VIEW_DISTANCE = 15;
export const MOVEMENT_SPEED = 4;
export const ANIMATION_SPEED = 10;

export const TILE_COLORS: Record<string, string> = {
  grass: "#4ade80",
  water: "#60a5fa",
  forest: "#166534",
  mountain: "#57534e",
  city: "#94a3b8",
  sand: "#fde047",
  center: "#ef4444",
  cave: "#374151",
  volcano: "#dc2626",
  crystal: "#a855f7",
  storm: "#6366f1",
};

export const TYPE_CHART: Record<ElementType, ElementType[]> = {
  fire: ['grass', 'wind'],
  water: ['fire', 'earth'],
  grass: ['water', 'electric'],
  wind: ['earth', 'grass'],
  electric: ['water', 'wind'],
  earth: ['fire', 'electric'],
  plasma: ['dragon'],
  dragon: ['dragon'],
};

export const TYPE_WEAKNESS: Record<ElementType, ElementType[]> = {
  fire: ['water', 'earth'],
  water: ['grass', 'electric'],
  grass: ['fire', 'wind'],
  wind: ['electric', 'plasma'],
  electric: ['earth'],
  earth: ['water', 'grass'],
  plasma: ['earth'],
  dragon: ['dragon', 'plasma'],
};

export const TYPE_EFFECTIVENESS: Record<ElementType, Record<ElementType, number>> = {
  fire: { fire: 1, water: 0.5, grass: 2, wind: 2, electric: 1, earth: 0.5, plasma: 1, dragon: 1 },
  water: { fire: 2, water: 1, grass: 0.5, wind: 1, electric: 0.5, earth: 2, plasma: 1, dragon: 1 },
  grass: { fire: 0.5, water: 2, grass: 1, wind: 0.5, electric: 2, earth: 1, plasma: 1, dragon: 1 },
  wind: { fire: 1, water: 1, grass: 2, wind: 1, electric: 0.5, earth: 2, plasma: 0.5, dragon: 1 },
  electric: { fire: 1, water: 2, grass: 0.5, wind: 2, electric: 1, earth: 0.5, plasma: 1, dragon: 1 },
  earth: { fire: 2, water: 0.5, grass: 0.5, wind: 0.5, electric: 2, earth: 1, plasma: 2, dragon: 1 },
  plasma: { fire: 1, water: 1, grass: 1, wind: 2, electric: 1, earth: 0.5, plasma: 1, dragon: 2 },
  dragon: { fire: 1, water: 1, grass: 1, wind: 1, electric: 1, earth: 1, plasma: 0.5, dragon: 2 },
};

export const TYPE_COLORS: Record<ElementType, string> = {
  fire: '#ef4444',
  water: '#3b82f6',
  grass: '#22c55e',
  wind: '#a3e635',
  electric: '#facc15',
  earth: '#a16207',
  plasma: '#d946ef',
  dragon: '#6366f1',
};

export const RARITY_RATES = {
  common: 0.55,
  uncommon: 0.30,
  rare: 0.12,
  legendary: 0.03,
};

export const RARITY_REWARDS = {
  common: 1,
  uncommon: 2,
  rare: 4,
  legendary: 10,
};

export const RARITY_COLORS = {
  common: '#9ca3af',
  uncommon: '#22c55e',
  rare: '#3b82f6',
  legendary: '#eab308',
};

export const SHOP_PRICES = {
  captureDevice: 5,
  potion: 2,
  oran_berry: 3,
  sitrus_berry: 6,
  attack_boost: 8,
  defense_boost: 8,
};

export const HEAL_COST = 0;

export const BASE_STATS: Record<RarityType, { hp: number; attack: number; defense: number }> = {
  common: { hp: 40, attack: 12, defense: 8 },
  uncommon: { hp: 50, attack: 15, defense: 10 },
  rare: { hp: 60, attack: 18, defense: 12 },
  legendary: { hp: 80, attack: 22, defense: 15 },
};

import { RarityType } from './types';

export const calculateMaxHp = (baseHp: number, level: number): number => {
  return Math.floor(baseHp * (1 + (level - 1) * 0.01));
};

export const calculateDamage = (
  attackerAttack: number, 
  defenderDefense: number, 
  movePower: number, 
  isSuperEffective: boolean
): number => {
  const baseDamage = Math.max(1, attackerAttack - defenderDefense);
  const effectiveness = isSuperEffective ? 1.5 : 1.0;
  return Math.floor(baseDamage * (movePower / 50) * effectiveness);
};

export const MOVES: Record<string, Move> = {
  ember: { id: 1, name: 'Ember', element: 'fire', basePower: 4, accuracy: 100, effectChance: 0, levelRequirement: 1, description: 'A small flame attack' },
  flamethrower: { id: 2, name: 'Flamethrower', element: 'fire', basePower: 8, accuracy: 95, effectType: 'status', effectName: 'burn', effectChance: 20, levelRequirement: 4, description: 'A stream of fire' },
  inferno: { id: 3, name: 'Inferno', element: 'fire', basePower: 12, accuracy: 85, effectType: 'status', effectName: 'burn', effectChance: 35, levelRequirement: 8, description: 'A devastating fire blast' },
  
  splash: { id: 4, name: 'Splash', element: 'water', basePower: 4, accuracy: 100, effectChance: 0, levelRequirement: 1, description: 'A water attack' },
  hydro_pump: { id: 5, name: 'Hydro Pump', element: 'water', basePower: 10, accuracy: 90, effectChance: 0, levelRequirement: 5, description: 'Powerful water blast' },
  tsunami: { id: 6, name: 'Tsunami', element: 'water', basePower: 14, accuracy: 80, effectType: 'status', effectName: 'frozen', effectChance: 25, levelRequirement: 9, description: 'A massive wave' },
  
  vine_whip: { id: 7, name: 'Vine Whip', element: 'grass', basePower: 5, accuracy: 100, effectChance: 0, levelRequirement: 1, description: 'Strikes with vines' },
  solar_beam: { id: 8, name: 'Solar Beam', element: 'grass', basePower: 11, accuracy: 90, effectChance: 0, levelRequirement: 6, description: 'Concentrated sunlight' },
  leaf_storm: { id: 9, name: 'Leaf Storm', element: 'grass', basePower: 13, accuracy: 85, effectType: 'status', effectName: 'poison', effectChance: 30, levelRequirement: 8, description: 'A storm of razor leaves' },
  
  gust: { id: 10, name: 'Gust', element: 'wind', basePower: 4, accuracy: 100, effectChance: 0, levelRequirement: 1, description: 'A gust of wind' },
  tornado: { id: 11, name: 'Tornado', element: 'wind', basePower: 9, accuracy: 90, effectChance: 0, levelRequirement: 5, description: 'A powerful tornado' },
  hurricane: { id: 12, name: 'Hurricane', element: 'wind', basePower: 13, accuracy: 80, effectChance: 0, levelRequirement: 8, description: 'A devastating hurricane' },
  
  spark: { id: 13, name: 'Spark', element: 'electric', basePower: 5, accuracy: 100, effectType: 'status', effectName: 'paralysis', effectChance: 15, levelRequirement: 1, description: 'An electric spark' },
  thunderbolt: { id: 14, name: 'Thunderbolt', element: 'electric', basePower: 10, accuracy: 95, effectType: 'status', effectName: 'paralysis', effectChance: 25, levelRequirement: 5, description: 'A powerful bolt' },
  lightning_storm: { id: 15, name: 'Lightning Storm', element: 'electric', basePower: 14, accuracy: 85, effectType: 'status', effectName: 'paralysis', effectChance: 40, levelRequirement: 9, description: 'A storm of lightning' },
  
  rock_throw: { id: 16, name: 'Rock Throw', element: 'earth', basePower: 5, accuracy: 100, effectChance: 0, levelRequirement: 1, description: 'Throws a rock' },
  earthquake: { id: 17, name: 'Earthquake', element: 'earth', basePower: 11, accuracy: 90, effectChance: 0, levelRequirement: 6, description: 'Shakes the ground' },
  meteor: { id: 18, name: 'Meteor', element: 'earth', basePower: 15, accuracy: 75, effectChance: 0, levelRequirement: 10, description: 'A meteor strike' },
  
  energy_pulse: { id: 19, name: 'Energy Pulse', element: 'plasma', basePower: 6, accuracy: 100, effectChance: 0, levelRequirement: 1, description: 'A pulse of plasma' },
  plasma_beam: { id: 20, name: 'Plasma Beam', element: 'plasma', basePower: 10, accuracy: 90, effectType: 'status', effectName: 'poison', effectChance: 20, levelRequirement: 5, description: 'Concentrated plasma' },
  void_blast: { id: 21, name: 'Void Blast', element: 'plasma', basePower: 14, accuracy: 80, effectType: 'status', effectName: 'poison', effectChance: 35, levelRequirement: 9, description: 'Energy from the void' },
  
  dragon_claw: { id: 22, name: 'Dragon Claw', element: 'dragon', basePower: 7, accuracy: 100, effectChance: 0, levelRequirement: 1, description: 'Sharp dragon claws' },
  dragon_breath: { id: 23, name: 'Dragon Breath', element: 'dragon', basePower: 11, accuracy: 90, effectType: 'status', effectName: 'paralysis', effectChance: 20, levelRequirement: 5, description: 'Ancient dragon fire' },
  dragons_fury: { id: 24, name: "Dragon's Fury", element: 'dragon', basePower: 15, accuracy: 80, effectChance: 0, levelRequirement: 10, description: 'Ultimate dragon attack' },
  
  tackle: { id: 25, name: 'Tackle', element: 'plasma', basePower: 3, accuracy: 100, effectChance: 0, levelRequirement: 1, description: 'A basic tackle' },
  quick_attack: { id: 26, name: 'Quick Attack', element: 'wind', basePower: 4, accuracy: 100, effectChance: 0, levelRequirement: 1, description: 'A fast strike' },
};

export const ITEMS: Record<string, Item> = {
  oran_berry: { id: 'oran_berry', name: 'Oran Berry', type: 'berry', effect: { stat: 'hp', value: 20 }, description: 'Restores 20 HP' },
  sitrus_berry: { id: 'sitrus_berry', name: 'Sitrus Berry', type: 'berry', effect: { stat: 'hp', value: 50 }, description: 'Restores 50 HP' },
  attack_boost: { id: 'attack_boost', name: 'Power Chip', type: 'stat_boost', effect: { stat: 'attack', value: 2 }, description: 'Permanently raises Attack by 2' },
  defense_boost: { id: 'defense_boost', name: 'Shield Chip', type: 'stat_boost', effect: { stat: 'defense', value: 2 }, description: 'Permanently raises Defense by 2' },
};

export const STARTER_OPTIONS: StarterOption[] = [
  { id: 'pyro', name: 'Pyro', element: 'fire', description: 'A fierce fire spirit with burning determination', sprite: 'fire' },
  { id: 'aqua', name: 'Aqua', element: 'water', description: 'A calm water entity with flowing grace', sprite: 'water' },
  { id: 'flora', name: 'Flora', element: 'grass', description: 'A nature guardian with nurturing power', sprite: 'grass' },
];

export const MONSTER_PREFIXES = [
  'Neuro', 'Cyber', 'Data', 'Pixel', 'Quantum', 'Binary', 'Vector', 'Matrix', 'Tensor', 'Synth',
  'Proto', 'Meta', 'Hyper', 'Ultra', 'Mega', 'Giga', 'Terra', 'Void', 'Flux', 'Nova',
  'Shadow', 'Crystal', 'Storm', 'Frost', 'Blaze', 'Thunder', 'Quake', 'Gale', 'Aero', 'Geo',
];

export const MONSTER_SUFFIXES = [
  'Byte', 'Core', 'Node', 'Bot', 'Drone', 'Spark', 'Pulse', 'Wave', 'Beam', 'Ray',
  'Fang', 'Claw', 'Wing', 'Tail', 'Horn', 'Scale', 'Shell', 'Mane', 'Paw', 'Fin',
  'Drake', 'Wyrm', 'Serpent', 'Beast', 'Spirit', 'Phantom', 'Specter', 'Guardian', 'Knight', 'Lord',
];

export const LEGENDARY_DRAGONS: Record<ElementType, { name: string; title: string }> = {
  fire: { name: 'Ignitron', title: 'Sky Dragon of Flames' },
  water: { name: 'Tsunamis', title: 'Sky Dragon of Tides' },
  grass: { name: 'Verdantis', title: 'Sky Dragon of Growth' },
  wind: { name: 'Zephyrus', title: 'Sky Dragon of Storms' },
  electric: { name: 'Voltarix', title: 'Sky Dragon of Thunder' },
  earth: { name: 'Terrakron', title: 'Sky Dragon of Mountains' },
  plasma: { name: 'Cosmicon', title: 'Sky Dragon of the Void' },
  dragon: { name: 'Primordius', title: 'The First Dragon' },
};

export const AI_RIVAL_NAMES = [
  'AlphaZero', 'DeepMind', 'NeuralNet', 'TensorFlow', 'PyTorch', 
  'GradientBot', 'BackProp', 'SigmoidAI', 'ReluAgent', 'SoftMax',
  'TransformAI', 'AttentionBot', 'EmbedAgent', 'LatentAI', 'VectorBot',
];
