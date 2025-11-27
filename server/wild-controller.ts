import { IStorage } from './storage';
import { WildPokemon, InsertWildPokemon, Area } from '@shared/schema';
import { getMovesForElementAndLevel, getBasicMovesForElement, MOVES_DATA } from './data/moves';

const AREA_SIZE = 1024;
const MAX_WILD_POKEMON = 22;
const SPAWN_INTERVAL = 5000;
const MOVE_INTERVAL = 500;
const LEVEL_UP_SURVIVAL_TIME = 30;
const ENCOUNTER_RADIUS = 64;

const MONSTER_NAMES_BY_ELEMENT: Record<string, string[]> = {
  fire: ['Emberwolf', 'Blazewolf', 'Cinderkit', 'Phoenixling', 'Magmacore', 'Flamedrake', 'Pyroclaw', 'Infernape', 'Volcanix', 'Solarflare', 'Charburn', 'Ignisaur', 'Pyro', 'Ember', 'Blaze'],
  water: ['Aquafin', 'Tidalfin', 'Bubbleshell', 'Seadrake', 'Coralheart', 'Deepdiver', 'Mistral', 'Frostide', 'Leviathan', 'Tsunamiking', 'Streamwing', 'Hydrolix', 'Aqua', 'Splash', 'Wave'],
  grass: ['Leafpup', 'Forestwolf', 'Seedling', 'Thornback', 'Vinelash', 'Bloomtail', 'Mossback', 'Treant', 'Floralord', 'Worldtree', 'Fernfox', 'Bamboodle', 'Flora', 'Fern', 'Sprout'],
  wind: ['Zephyrkit', 'Stormcat', 'Breezewing', 'Cyclonix', 'Gustwing', 'Cloudhopper', 'Tornadeon', 'Mistwalker', 'Tempestlord', 'Skyfather', 'Galebird', 'Aerosnake', 'Zephyr', 'Gust', 'Breeze'],
  electric: ['Sparkpup', 'Thunderdog', 'Voltmouse', 'Staticat', 'Lightningeel', 'Shockbird', 'Thunderbeast', 'Plasmarat', 'Stormking', 'Thundergod', 'Zapfrog', 'Circuitworm', 'Volt', 'Spark', 'Shock'],
  earth: ['Mudpup', 'Clayhound', 'Pebblet', 'Boulderback', 'Sandsnake', 'Crystalcrab', 'Geomole', 'Irongolem', 'Earthtitan', 'Mountainlord', 'Terraworm', 'Stalagmite', 'Terra', 'Rock', 'Stone'],
  plasma: ['Sparklet', 'Plasmacore', 'Voidcat', 'Cosmicpup', 'Nebulafish', 'Stardust', 'Singularity', 'Quasar', 'Darkmatter', 'Cosmobat', 'Voidworm', 'Galaxian', 'Ion', 'Nebula', 'Cosmic'],
  dragon: ['Drakeling', 'Dragonlord', 'Wyrmling', 'Wyvern', 'Hydrahead', 'Ancientwyrm', 'Scaleling', 'Dragonspawn', 'Drake', 'Wyrm', 'Serpent'],
};

function getMonsterNameForElement(element: string): string {
  const names = MONSTER_NAMES_BY_ELEMENT[element] || MONSTER_NAMES_BY_ELEMENT.fire;
  return names[Math.floor(Math.random() * names.length)];
}
const ELEMENTS = ['fire', 'water', 'grass', 'wind', 'electric', 'earth', 'plasma', 'dragon'] as const;
type ElementType = typeof ELEMENTS[number];

const RARITY_RATES = {
  common: 0.55,
  uncommon: 0.30,
  rare: 0.12,
  legendary: 0.03,
};

const BASE_STATS: Record<string, { hp: number; attack: number; defense: number }> = {
  common: { hp: 40, attack: 12, defense: 8 },
  uncommon: { hp: 50, attack: 15, defense: 10 },
  rare: { hp: 60, attack: 18, defense: 12 },
  legendary: { hp: 80, attack: 22, defense: 15 },
};

const TYPE_EFFECTIVENESS: Record<string, Record<string, number>> = {
  fire: { fire: 1, water: 0.5, grass: 2, wind: 2, electric: 1, earth: 0.5, plasma: 1, dragon: 1 },
  water: { fire: 2, water: 1, grass: 0.5, wind: 1, electric: 0.5, earth: 2, plasma: 1, dragon: 1 },
  grass: { fire: 0.5, water: 2, grass: 1, wind: 0.5, electric: 2, earth: 1, plasma: 1, dragon: 1 },
  wind: { fire: 1, water: 1, grass: 2, wind: 1, electric: 0.5, earth: 2, plasma: 0.5, dragon: 1 },
  electric: { fire: 1, water: 2, grass: 0.5, wind: 2, electric: 1, earth: 0.5, plasma: 1, dragon: 1 },
  earth: { fire: 2, water: 0.5, grass: 0.5, wind: 0.5, electric: 2, earth: 1, plasma: 2, dragon: 1 },
  plasma: { fire: 1, water: 1, grass: 1, wind: 2, electric: 1, earth: 0.5, plasma: 1, dragon: 2 },
  dragon: { fire: 1, water: 1, grass: 1, wind: 1, electric: 1, earth: 1, plasma: 0.5, dragon: 2 },
};

const MOVES: Record<string, { name: string; element: string; power: number }> = {
  ember: { name: 'Ember', element: 'fire', power: 40 },
  flamethrower: { name: 'Flamethrower', element: 'fire', power: 65 },
  splash: { name: 'Splash', element: 'water', power: 40 },
  hydro_pump: { name: 'Hydro Pump', element: 'water', power: 75 },
  vine_whip: { name: 'Vine Whip', element: 'grass', power: 45 },
  solar_beam: { name: 'Solar Beam', element: 'grass', power: 80 },
  gust: { name: 'Gust', element: 'wind', power: 40 },
  tornado: { name: 'Tornado', element: 'wind', power: 70 },
  spark: { name: 'Spark', element: 'electric', power: 45 },
  thunderbolt: { name: 'Thunderbolt', element: 'electric', power: 75 },
  rock_throw: { name: 'Rock Throw', element: 'earth', power: 50 },
  earthquake: { name: 'Earthquake', element: 'earth', power: 80 },
  energy_pulse: { name: 'Energy Pulse', element: 'plasma', power: 55 },
  plasma_beam: { name: 'Plasma Beam', element: 'plasma', power: 75 },
  dragon_claw: { name: 'Dragon Claw', element: 'dragon', power: 60 },
  dragon_breath: { name: 'Dragon Breath', element: 'dragon', power: 80 },
  tackle: { name: 'Tackle', element: 'plasma', power: 35 },
  quick_attack: { name: 'Quick Attack', element: 'wind', power: 40 },
};

interface NeuralState {
  weights: number[][];
  biases: number[];
  learningRate: number;
  generation: number;
}

const INPUT_SIZE = 12;
const HIDDEN_SIZE = 8;
const OUTPUT_SIZE = 4;

function createNeuralState(inheritedWeights?: NeuralState): NeuralState {
  if (inheritedWeights) {
    return {
      weights: inheritedWeights.weights.map(layer => 
        layer.map(w => w + (Math.random() - 0.5) * 0.1)
      ),
      biases: inheritedWeights.biases.map(b => b + (Math.random() - 0.5) * 0.1),
      learningRate: inheritedWeights.learningRate,
      generation: inheritedWeights.generation + 1
    };
  }
  
  const weights: number[][] = [];
  const biases: number[] = [];
  
  for (let i = 0; i < HIDDEN_SIZE; i++) {
    const layerWeights: number[] = [];
    for (let j = 0; j < INPUT_SIZE; j++) {
      layerWeights.push((Math.random() - 0.5) * 0.5);
    }
    weights.push(layerWeights);
    biases.push((Math.random() - 0.5) * 0.1);
  }
  
  for (let i = 0; i < OUTPUT_SIZE; i++) {
    const layerWeights: number[] = [];
    for (let j = 0; j < HIDDEN_SIZE; j++) {
      layerWeights.push((Math.random() - 0.5) * 0.5);
    }
    weights.push(layerWeights);
    biases.push((Math.random() - 0.5) * 0.1);
  }
  
  return {
    weights,
    biases,
    learningRate: 0.1,
    generation: 1
  };
}

function relu(x: number): number {
  return Math.max(0, x);
}

function softmax(values: number[]): number[] {
  const maxVal = Math.max(...values);
  const exp = values.map(v => Math.exp(v - maxVal));
  const sum = exp.reduce((a, b) => a + b, 0);
  return exp.map(e => e / sum);
}

function encodeElement(element: string): number {
  const idx = ELEMENTS.indexOf(element as ElementType);
  return idx >= 0 ? idx / (ELEMENTS.length - 1) : 0;
}

function forward(state: NeuralState, input: number[]): number[] {
  let hidden: number[] = [];
  for (let i = 0; i < HIDDEN_SIZE; i++) {
    let sum = state.biases[i];
    for (let j = 0; j < INPUT_SIZE; j++) {
      sum += state.weights[i][j] * input[j];
    }
    hidden.push(relu(sum));
  }
  
  let output: number[] = [];
  for (let i = 0; i < OUTPUT_SIZE; i++) {
    let sum = state.biases[HIDDEN_SIZE + i];
    for (let j = 0; j < HIDDEN_SIZE; j++) {
      sum += state.weights[HIDDEN_SIZE + i][j] * hidden[j];
    }
    output.push(sum);
  }
  
  return softmax(output);
}

function chooseAction(state: NeuralState, input: number[]): number {
  const probs = forward(state, input);
  const r = Math.random();
  let cumulative = 0;
  for (let i = 0; i < probs.length; i++) {
    cumulative += probs[i];
    if (r <= cumulative) return i;
  }
  return probs.length - 1;
}

function getRandomRarity(): string {
  const roll = Math.random();
  if (roll < RARITY_RATES.legendary) return 'legendary';
  if (roll < RARITY_RATES.legendary + RARITY_RATES.rare) return 'rare';
  if (roll < RARITY_RATES.legendary + RARITY_RATES.rare + RARITY_RATES.uncommon) return 'uncommon';
  return 'common';
}

function getMovesForWildPokemon(element: string, level: number): string[] {
  return getMovesForElementAndLevel(element, level);
}

function getMovePowerFromData(moveName: string): number {
  const move = MOVES_DATA.find(m => m.name.toLowerCase() === moveName.toLowerCase());
  return move?.basePower ?? 0;
}

function updateMovesForLevel(element: string, currentMoves: string[], level: number): string[] {
  const availableMoves = MOVES_DATA
    .filter(m => m.element === element && (m.levelRequirement ?? 1) <= level)
    .sort((a, b) => (b.basePower ?? 0) - (a.basePower ?? 0));
  
  const availableMoveNames = availableMoves.map(m => m.name);
  const currentMoveSet = new Set(currentMoves);
  
  const newMoves = availableMoveNames.filter(m => !currentMoveSet.has(m));
  
  let updatedMoves = [...currentMoves];
  
  for (const newMove of newMoves) {
    if (updatedMoves.length < 4) {
      updatedMoves.push(newMove);
    } else {
      const movePowers = updatedMoves.map(m => getMovePowerFromData(m));
      const minPower = Math.min(...movePowers);
      const newMovePower = getMovePowerFromData(newMove);
      
      if (newMovePower > minPower) {
        const minIndex = movePowers.indexOf(minPower);
        updatedMoves[minIndex] = newMove;
      }
    }
  }
  
  return updatedMoves.slice(0, 4);
}

function calculateMaxHp(baseHp: number, level: number): number {
  return Math.floor(baseHp * (1 + (level - 1) * 0.01));
}

function calculateDamage(attackerAttack: number, defenderDefense: number, movePower: number, effectiveness: number): number {
  const baseDamage = Math.max(1, attackerAttack + movePower - defenderDefense);
  return Math.floor(baseDamage * effectiveness);
}

export class WildController {
  private storage: IStorage;
  private activeAreas: Map<string, NodeJS.Timeout[]> = new Map();
  
  constructor(storage: IStorage) {
    this.storage = storage;
  }
  
  async initializeArea(areaId: string, inheritedWeights?: NeuralState): Promise<void> {
    const area = await this.storage.getArea(areaId);
    if (!area) return;
    
    const existingPokemon = await this.storage.getAliveWildPokemonByAreaId(areaId);
    const toSpawn = MAX_WILD_POKEMON - existingPokemon.length;
    
    for (let i = 0; i < toSpawn; i++) {
      await this.spawnWildPokemon(areaId, inheritedWeights);
    }
    
    const timers: NodeJS.Timeout[] = [];
    
    const spawnTimer = setInterval(async () => {
      const current = await this.storage.getAliveWildPokemonByAreaId(areaId);
      if (current.length < MAX_WILD_POKEMON) {
        await this.spawnWildPokemon(areaId, inheritedWeights);
      }
    }, SPAWN_INTERVAL);
    timers.push(spawnTimer);
    
    const moveTimer = setInterval(async () => {
      const pokemon = await this.storage.getAliveWildPokemonByAreaId(areaId);
      for (const p of pokemon) {
        await this.moveWildPokemon(p.id);
      }
    }, MOVE_INTERVAL);
    timers.push(moveTimer);
    
    const encounterTimer = setInterval(async () => {
      await this.checkEncounters(areaId);
    }, MOVE_INTERVAL * 2);
    timers.push(encounterTimer);
    
    const updateTimer = setInterval(async () => {
      await this.updateLevelsAndTitles(areaId);
    }, 1000);
    timers.push(updateTimer);
    
    this.activeAreas.set(areaId, timers);
  }
  
  async spawnWildPokemon(areaId: string, inheritedWeights?: NeuralState): Promise<WildPokemon | null> {
    const area = await this.storage.getArea(areaId);
    if (!area) return null;
    
    const nonDragonElements = ELEMENTS.filter(e => e !== 'dragon');
    const element = nonDragonElements[Math.floor(Math.random() * nonDragonElements.length)];
    const rarity = getRandomRarity();
    const name = getMonsterNameForElement(element);
    
    const levelRange = area.maxLevel - area.minLevel;
    const level = area.minLevel + Math.floor(Math.random() * (levelRange + 1));
    
    const baseStats = BASE_STATS[rarity];
    const baseHp = baseStats.hp + Math.floor(Math.random() * 10) - 5;
    const maxHp = calculateMaxHp(baseHp, level);
    
    const PLAYER_START_X = 100;
    const PLAYER_START_Y = 100;
    const SPAWN_RADIUS = 6;
    const positionX = PLAYER_START_X + Math.floor(Math.random() * SPAWN_RADIUS * 2) - SPAWN_RADIUS;
    const positionY = PLAYER_START_Y + Math.floor(Math.random() * SPAWN_RADIUS * 2) - SPAWN_RADIUS;
    
    const neuralState = createNeuralState(inheritedWeights);
    const moves = getMovesForWildPokemon(element, level);
    
    const insertData: InsertWildPokemon = {
      areaId,
      name,
      element,
      rarity,
      level,
      hp: maxHp,
      maxHp,
      attack: baseStats.attack + Math.floor(Math.random() * 4) - 2,
      defense: baseStats.defense + Math.floor(Math.random() * 4) - 2,
      movesJson: moves,
      sprite: element,
      positionX,
      positionY,
      neuralStateJson: neuralState,
      survivalTime: 0,
      battlesWon: 0,
      isBoss: false,
      isMega: false,
      isAlive: true,
    };
    
    return await this.storage.createWildPokemon(insertData);
  }
  
  async moveWildPokemon(wildId: string): Promise<void> {
    const allWild = await this.storage.getWildPokemonByAreaId('');
    const wild = allWild.find(w => w.id === wildId);
    if (!wild || !wild.isAlive) return;
    
    const moveDistance = 16;
    const directions = [
      { dx: moveDistance, dy: 0 },
      { dx: -moveDistance, dy: 0 },
      { dx: 0, dy: moveDistance },
      { dx: 0, dy: -moveDistance },
    ];
    
    const dir = directions[Math.floor(Math.random() * directions.length)];
    let newX = wild.positionX + dir.dx;
    let newY = wild.positionY + dir.dy;
    
    newX = Math.max(0, Math.min(AREA_SIZE - 1, newX));
    newY = Math.max(0, Math.min(AREA_SIZE - 1, newY));
    
    await this.storage.updateWildPokemon(wildId, {
      positionX: newX,
      positionY: newY,
    });
  }
  
  async checkEncounters(areaId: string): Promise<void> {
    const alivePokemon = await this.storage.getAliveWildPokemonByAreaId(areaId);
    
    for (let i = 0; i < alivePokemon.length; i++) {
      for (let j = i + 1; j < alivePokemon.length; j++) {
        const a = alivePokemon[i];
        const b = alivePokemon[j];
        
        if (!a.isAlive || !b.isAlive) continue;
        
        const distance = Math.sqrt(
          Math.pow(a.positionX - b.positionX, 2) + 
          Math.pow(a.positionY - b.positionY, 2)
        );
        
        if (distance < ENCOUNTER_RADIUS) {
          await this.simulateBattle(a, b);
          return;
        }
      }
    }
  }
  
  async simulateBattle(attacker: WildPokemon, defender: WildPokemon): Promise<{ winner: WildPokemon; loser: WildPokemon }> {
    let attackerHp = attacker.hp;
    let defenderHp = defender.hp;
    
    const attackerState = attacker.neuralStateJson as NeuralState;
    const defenderState = defender.neuralStateJson as NeuralState;
    
    const attackerMoves = (attacker.movesJson as string[]) || ['tackle'];
    const defenderMoves = (defender.movesJson as string[]) || ['tackle'];
    
    let turn = 0;
    const maxTurns = 20;
    
    while (attackerHp > 0 && defenderHp > 0 && turn < maxTurns) {
      const attackerInput = [
        attackerHp / attacker.maxHp,
        attacker.level / 100,
        attacker.attack / 50,
        attacker.defense / 50,
        encodeElement(attacker.element),
        defenderHp / defender.maxHp,
        defender.level / 100,
        defender.attack / 50,
        defender.defense / 50,
        encodeElement(defender.element),
        1,
        turn / maxTurns,
      ];
      
      const attackerAction = chooseAction(attackerState, attackerInput);
      const attackerMoveId = attackerMoves[attackerAction % attackerMoves.length];
      const attackerMove = MOVES[attackerMoveId] || MOVES['tackle'];
      
      const effectiveness1 = TYPE_EFFECTIVENESS[attacker.element]?.[defender.element] || 1;
      const damage1 = calculateDamage(attacker.attack, defender.defense, attackerMove.power, effectiveness1);
      defenderHp -= damage1;
      
      if (defenderHp <= 0) break;
      
      const defenderInput = [
        defenderHp / defender.maxHp,
        defender.level / 100,
        defender.attack / 50,
        defender.defense / 50,
        encodeElement(defender.element),
        attackerHp / attacker.maxHp,
        attacker.level / 100,
        attacker.attack / 50,
        attacker.defense / 50,
        encodeElement(attacker.element),
        1,
        turn / maxTurns,
      ];
      
      const defenderAction = chooseAction(defenderState, defenderInput);
      const defenderMoveId = defenderMoves[defenderAction % defenderMoves.length];
      const defenderMove = MOVES[defenderMoveId] || MOVES['tackle'];
      
      const effectiveness2 = TYPE_EFFECTIVENESS[defender.element]?.[attacker.element] || 1;
      const damage2 = calculateDamage(defender.attack, attacker.defense, defenderMove.power, effectiveness2);
      attackerHp -= damage2;
      
      turn++;
    }
    
    let winner: WildPokemon;
    let loser: WildPokemon;
    
    if (attackerHp > defenderHp) {
      winner = attacker;
      loser = defender;
    } else {
      winner = defender;
      loser = attacker;
    }
    
    await this.storage.updateWildPokemon(loser.id, {
      isAlive: false,
      hp: 0,
    });
    
    await this.storage.updateWildPokemon(winner.id, {
      battlesWon: winner.battlesWon + 1,
      hp: Math.max(1, winner === attacker ? attackerHp : defenderHp),
    });
    
    return { winner, loser };
  }
  
  async updateLevelsAndTitles(areaId: string): Promise<void> {
    const alivePokemon = await this.storage.getAliveWildPokemonByAreaId(areaId);
    
    for (const pokemon of alivePokemon) {
      const newSurvivalTime = pokemon.survivalTime + 1;
      const updates: Record<string, any> = {
        survivalTime: newSurvivalTime,
      };
      
      if (newSurvivalTime > 0 && newSurvivalTime % LEVEL_UP_SURVIVAL_TIME === 0) {
        const newLevel = pokemon.level + 1;
        updates.level = newLevel;
        
        const currentMoves = (pokemon.movesJson as string[]) || [];
        const updatedMoves = updateMovesForLevel(pokemon.element, currentMoves, newLevel);
        updates.movesJson = updatedMoves;
        
        if (newLevel > 2 && !pokemon.isBoss) {
          updates.isBoss = true;
        }
      }
      
      await this.storage.updateWildPokemon(pokemon.id, updates);
    }
    
    const refreshedPokemon = await this.storage.getAliveWildPokemonByAreaId(areaId);
    if (refreshedPokemon.length === 0) return;
    
    let highestLevel = 0;
    let highestId = '';
    
    for (const pokemon of refreshedPokemon) {
      if (pokemon.level > highestLevel) {
        highestLevel = pokemon.level;
        highestId = pokemon.id;
      }
    }
    
    for (const pokemon of refreshedPokemon) {
      if (pokemon.id === highestId && !pokemon.isMega) {
        await this.storage.updateWildPokemon(pokemon.id, { isMega: true });
      } else if (pokemon.id !== highestId && pokemon.isMega) {
        await this.storage.updateWildPokemon(pokemon.id, { isMega: false });
      }
    }
  }
  
  async getWildPokemonInViewport(areaId: string, x: number, y: number, radius: number): Promise<WildPokemon[]> {
    const alivePokemon = await this.storage.getAliveWildPokemonByAreaId(areaId);
    
    return alivePokemon.filter(pokemon => {
      const distance = Math.sqrt(
        Math.pow(pokemon.positionX - x, 2) + 
        Math.pow(pokemon.positionY - y, 2)
      );
      return distance <= radius;
    });
  }
  
  stopArea(areaId: string): void {
    const timers = this.activeAreas.get(areaId);
    if (timers) {
      for (const timer of timers) {
        clearInterval(timer);
      }
      this.activeAreas.delete(areaId);
    }
  }
}
