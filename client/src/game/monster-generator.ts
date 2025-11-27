import { Pokemon, ElementType, RarityType } from './types';
import { 
  MONSTER_PREFIXES, 
  MONSTER_SUFFIXES, 
  LEGENDARY_DRAGONS,
  calculateMaxHp,
  BASE_STATS,
  RARITY_RATES,
  TYPE_CHART
} from './constants';
import { getBasicMovesForElement, getMovesForElementAndLevel, getRivalStarterMoves } from './battle-utils';

const SUPER_EFFECTIVE_AGAINST: Record<ElementType, ElementType> = {
  fire: 'water',
  water: 'grass',
  grass: 'fire',
  wind: 'earth',
  electric: 'wind',
  earth: 'electric',
  plasma: 'dragon',
  dragon: 'plasma',
};

function seededRandom(seed: number): () => number {
  return () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
}

const ELEMENTS: ElementType[] = ['fire', 'water', 'grass', 'wind', 'electric', 'earth', 'plasma', 'dragon'];

function getRandomElement(random: () => number): ElementType {
  const nonDragonElements = ELEMENTS.filter(e => e !== 'dragon');
  return nonDragonElements[Math.floor(random() * nonDragonElements.length)];
}

function getRandomRarity(random: () => number): RarityType {
  const roll = random();
  if (roll < RARITY_RATES.legendary) return 'legendary';
  if (roll < RARITY_RATES.legendary + RARITY_RATES.rare) return 'rare';
  if (roll < RARITY_RATES.legendary + RARITY_RATES.rare + RARITY_RATES.uncommon) return 'uncommon';
  return 'common';
}

function generateMonsterName(random: () => number, element: ElementType): string {
  const prefix = MONSTER_PREFIXES[Math.floor(random() * MONSTER_PREFIXES.length)];
  const suffix = MONSTER_SUFFIXES[Math.floor(random() * MONSTER_SUFFIXES.length)];
  return `${prefix}${suffix}`;
}

function getMovesForPokemon(element: ElementType, level: number): string[] {
  return getMovesForElementAndLevel(element, level);
}

export function generateMonsterId(seed: number): string {
  return `mon_${seed.toString(36)}_${Date.now().toString(36)}`;
}

export function generateMonster(seed: number, level: number = 5): Pokemon {
  const random = seededRandom(seed);
  
  const element = getRandomElement(random);
  const rarity = getRandomRarity(random);
  const name = generateMonsterName(random, element);
  
  const baseStats = BASE_STATS[rarity];
  const baseHp = baseStats.hp + Math.floor(random() * 10) - 5;
  const maxHp = calculateMaxHp(baseHp, level);
  
  const spriteVariant = Math.floor(random() * 16);
  
  return {
    id: generateMonsterId(seed),
    name,
    element,
    rarity,
    level,
    hp: maxHp,
    maxHp,
    baseHp,
    attack: baseStats.attack + Math.floor(random() * 4) - 2,
    defense: baseStats.defense + Math.floor(random() * 4) - 2,
    moves: getMovesForPokemon(element, level),
    sprite: element,
    spriteVariant,
  };
}

export function generateLegendaryDragon(element: ElementType, level: number = 50): Pokemon {
  const dragon = LEGENDARY_DRAGONS[element];
  const baseStats = BASE_STATS.legendary;
  const baseHp = Math.floor(baseStats.hp * 1.5);
  const maxHp = calculateMaxHp(baseHp, level);
  
  return {
    id: `legendary_${element}_dragon`,
    name: dragon.name,
    element: 'dragon',
    rarity: 'legendary',
    level,
    hp: maxHp,
    maxHp,
    baseHp,
    attack: Math.floor(baseStats.attack * 1.3),
    defense: Math.floor(baseStats.defense * 1.2),
    moves: ['dragon_claw', 'dragon_breath', 'dragons_fury', getMovesForPokemon(element, level)[0]],
    sprite: 'dragon',
    spriteVariant: 15,
    isLegendary: true,
  };
}

export function generateStarterPokemon(element: ElementType, name: string): Pokemon {
  const level = 5;
  const baseStats = BASE_STATS.common;
  const baseHp = baseStats.hp;
  const maxHp = calculateMaxHp(baseHp, level);
  const basicMoves = getBasicMovesForElement(element);
  
  return {
    id: `starter_${element}`,
    name,
    element,
    rarity: 'common',
    level,
    hp: maxHp,
    maxHp,
    baseHp,
    attack: baseStats.attack,
    defense: baseStats.defense,
    moves: basicMoves.slice(0, 2),
    sprite: element,
    spriteVariant: 0,
  };
}

export function generateRivalPokemon(playerElement: ElementType, level: number, isFirstBattle: boolean = false): Pokemon {
  const counterElement = SUPER_EFFECTIVE_AGAINST[playerElement] || 
    (TYPE_CHART[playerElement]?.[0]) || 
    getRandomElement(Math.random);
  
  const baseStats = BASE_STATS.common;
  const baseHp = baseStats.hp;
  
  const actualLevel = isFirstBattle ? 1 : level;
  const maxHp = calculateMaxHp(baseHp, actualLevel);
  
  const random = Math.random;
  const spriteVariant = Math.floor(Math.random() * 16);
  
  const moves = isFirstBattle 
    ? getRandomStarterMoves()
    : getMovesForPokemon(counterElement, actualLevel);
  
  return {
    id: `rival_mon_${Date.now()}`,
    name: generateMonsterName(random, counterElement),
    element: counterElement,
    rarity: 'common',
    level: actualLevel,
    hp: maxHp,
    maxHp,
    baseHp,
    attack: isFirstBattle ? Math.floor(baseStats.attack * 0.5) : baseStats.attack,
    defense: isFirstBattle ? Math.floor(baseStats.defense * 0.5) : baseStats.defense,
    moves,
    sprite: counterElement,
    spriteVariant,
  };
}

function getRandomStarterMoves(): string[] {
  const weakMoves = ['Hop', 'Growl', 'Leer', 'Tackle', 'Scratch'];
  const shuffled = weakMoves.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 2);
}

export function generateMonsterBatch(count: number, baseLevel: number = 1): Pokemon[] {
  const monsters: Pokemon[] = [];
  const baseSeed = Date.now();
  
  for (let i = 0; i < count; i++) {
    const levelVariance = Math.floor(Math.random() * 5) - 2;
    const level = Math.max(1, baseLevel + levelVariance);
    monsters.push(generateMonster(baseSeed + i, level));
  }
  
  return monsters;
}

export const TOTAL_UNIQUE_MONSTERS = MONSTER_PREFIXES.length * MONSTER_SUFFIXES.length * ELEMENTS.length;
