import { createNoise2D } from 'simplex-noise';
import { Tile, TileType } from './types';

function mulberry32(seed: number) {
  return function() {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

let currentSeed = 12345;
let elevationNoise = createNoise2D(mulberry32(currentSeed));
let moistureNoise = createNoise2D(mulberry32(currentSeed + 1000));
let temperatureNoise = createNoise2D(mulberry32(currentSeed + 2000));
let detailNoise = createNoise2D(mulberry32(currentSeed + 3000));

export function setWorldSeed(seed: number) {
  currentSeed = seed;
  elevationNoise = createNoise2D(mulberry32(seed));
  moistureNoise = createNoise2D(mulberry32(seed + 1000));
  temperatureNoise = createNoise2D(mulberry32(seed + 2000));
  detailNoise = createNoise2D(mulberry32(seed + 3000));
}

function octaveNoise(noise: (x: number, y: number) => number, x: number, y: number, octaves: number = 4): number {
  let result = 0;
  let amplitude = 1;
  let frequency = 1;
  let maxValue = 0;
  
  for (let i = 0; i < octaves; i++) {
    result += noise(x * frequency, y * frequency) * amplitude;
    maxValue += amplitude;
    amplitude *= 0.5;
    frequency *= 2;
  }
  
  return result / maxValue;
}

export function getTileAt(x: number, y: number): Tile {
  const elevationScale = 0.03;
  const moistureScale = 0.04;
  const tempScale = 0.02;
  const detailScale = 0.1;
  
  const elevation = octaveNoise(elevationNoise, x * elevationScale, y * elevationScale, 4);
  const moisture = octaveNoise(moistureNoise, (x + 1000) * moistureScale, (y + 1000) * moistureScale, 3);
  const temperature = octaveNoise(temperatureNoise, (x + 5000) * tempScale, (y + 5000) * tempScale, 2);
  const detail = detailNoise(x * detailScale, y * detailScale);
  
  const cityNoise = elevationNoise(x * 0.008 + 500, y * 0.008 + 500);
  
  let type: TileType = 'grass';
  let collision = false;
  let variant = Math.floor((detail + 1) * 2);

  if (elevation < -0.5) {
    type = 'water';
    collision = true;
  } else if (elevation < -0.3) {
    type = 'sand';
  } else if (elevation > 0.7) {
    type = 'mountain';
    collision = true;
    
    if (temperature > 0.4 && detail > 0.3) {
      type = 'volcano';
      collision = true;
    }
  } else if (elevation > 0.5) {
    if (temperature < -0.3) {
      type = 'crystal';
    } else if (temperature > 0.3) {
      type = 'cave';
      collision = detail > 0.6;
    } else {
      type = 'mountain';
      collision = true;
    }
  } else if (elevation > 0.2) {
    if (moisture > 0.3) {
      type = 'forest';
    } else if (temperature > 0.5 && detail > 0.4) {
      type = 'storm';
    } else {
      type = 'grass';
    }
  } else {
    if (moisture > 0.4) {
      type = 'forest';
    } else if (moisture < -0.3) {
      type = 'sand';
    } else {
      type = 'grass';
    }
  }

  if (cityNoise > 0.75 && !collision && type !== 'water') {
    type = 'city';
    collision = false;
    
    const hash = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
    if (hash > 0.97) {
      type = 'center';
      collision = false;
    }
  }

  return {
    x,
    y,
    type,
    collision,
    variant
  };
}

export function generateChunk(chunkX: number, chunkY: number, chunkSize: number): Tile[] {
  const tiles: Tile[] = [];
  const startX = chunkX * chunkSize;
  const startY = chunkY * chunkSize;

  for (let y = 0; y < chunkSize; y++) {
    for (let x = 0; x < chunkSize; x++) {
      tiles.push(getTileAt(startX + x, startY + y));
    }
  }
  return tiles;
}

export function getBiomeName(tile: Tile): string {
  switch (tile.type) {
    case 'grass': return 'Grasslands';
    case 'water': return 'Ocean';
    case 'forest': return 'Neural Forest';
    case 'mountain': return 'Data Peaks';
    case 'city': return 'Tech Hub';
    case 'sand': return 'Silicon Desert';
    case 'center': return 'Healing Center';
    case 'cave': return 'Deep Network';
    case 'volcano': return 'Core Processor';
    case 'crystal': return 'Quantum Fields';
    case 'storm': return 'Storm Zone';
    default: return 'Unknown';
  }
}

export function getEncounterRate(tileType: TileType): number {
  switch (tileType) {
    case 'grass': return 0.1;
    case 'forest': return 0.15;
    case 'cave': return 0.2;
    case 'crystal': return 0.12;
    case 'storm': return 0.18;
    case 'volcano': return 0.08;
    default: return 0;
  }
}

export function getElementWeights(tileType: TileType): Record<string, number> {
  switch (tileType) {
    case 'grass': return { grass: 3, wind: 2, earth: 1 };
    case 'forest': return { grass: 4, earth: 2 };
    case 'water': return { water: 5 };
    case 'cave': return { earth: 3, plasma: 2 };
    case 'volcano': return { fire: 4, earth: 2 };
    case 'crystal': return { plasma: 3, electric: 3 };
    case 'storm': return { electric: 3, wind: 3 };
    case 'sand': return { earth: 2, fire: 2, wind: 1 };
    default: return { plasma: 1 };
  }
}
