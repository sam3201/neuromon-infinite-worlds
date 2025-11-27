import { InsertSpecies } from "@shared/schema";

export type ElementType = 'fire' | 'water' | 'grass' | 'wind' | 'electric' | 'earth' | 'plasma' | 'dragon';
export type RarityType = 'common' | 'uncommon' | 'rare' | 'legendary';

export const RARITY_MAX_STATS = {
  common: 30,
  uncommon: 40,
  rare: 50,
  legendary: 75
} as const;

const ELEMENT_PREFIXES: Record<ElementType, string[]> = {
  fire: [
    'Pyro', 'Ember', 'Flame', 'Inferno', 'Blaze', 'Burn', 'Scorch', 'Sear', 'Heat', 'Igni',
    'Flare', 'Ash', 'Cinder', 'Magma', 'Char', 'Torch', 'Solar', 'Furnace', 'Molten', 'Smolder',
    'Kindle', 'Pyre', 'Combust', 'Thermal', 'Corona', 'Vulcan', 'Lava', 'Spark', 'Radiant', 'Incendi'
  ],
  water: [
    'Hydro', 'Aqua', 'Frost', 'Cryo', 'Wave', 'Tide', 'Ocean', 'Ice', 'Glacier', 'Stream',
    'River', 'Marine', 'Coral', 'Mist', 'Dew', 'Rain', 'Snow', 'Sleet', 'Vapor', 'Hail',
    'Torrent', 'Cascade', 'Ripple', 'Surge', 'Tidal', 'Arctic', 'Polar', 'Frozen', 'Splash', 'Foam'
  ],
  grass: [
    'Flora', 'Fern', 'Bloom', 'Leaf', 'Vine', 'Root', 'Thorn', 'Petal', 'Sprout', 'Moss',
    'Herb', 'Seed', 'Bud', 'Bark', 'Grove', 'Forest', 'Meadow', 'Glade', 'Garden', 'Willow',
    'Oak', 'Pine', 'Ivy', 'Sage', 'Verdant', 'Chloro', 'Bio', 'Eco', 'Phyto', 'Terra'
  ],
  wind: [
    'Aero', 'Gust', 'Zephyr', 'Storm', 'Breeze', 'Gale', 'Tempest', 'Cyclone', 'Vortex', 'Draft',
    'Whirl', 'Squall', 'Blast', 'Typhoon', 'Tornado', 'Mistral', 'Jet', 'Sky', 'Cloud', 'Nimbus',
    'Stratos', 'Aether', 'Sirocco', 'Chinook', 'Trade', 'Monsoon', 'Zonal', 'Swirl', 'Spiral', 'Eddy'
  ],
  electric: [
    'Volt', 'Surge', 'Spark', 'Thunder', 'Shock', 'Bolt', 'Charge', 'Amp', 'Watt', 'Ohm',
    'Arc', 'Zap', 'Current', 'Static', 'Plasma', 'Ion', 'Electro', 'Tesla', 'Dynamo', 'Pulse',
    'Circuit', 'Flux', 'Jolt', 'Flash', 'Lightning', 'Storm', 'Strike', 'Power', 'Energy', 'Mega'
  ],
  earth: [
    'Geo', 'Terra', 'Stone', 'Crystal', 'Rock', 'Boulder', 'Pebble', 'Granite', 'Marble', 'Quartz',
    'Onyx', 'Jade', 'Obsidian', 'Basalt', 'Slate', 'Shale', 'Ore', 'Metal', 'Iron', 'Steel',
    'Titan', 'Mount', 'Peak', 'Canyon', 'Cliff', 'Cave', 'Seismic', 'Tectonic', 'Magnet', 'Core'
  ],
  plasma: [
    'Neo', 'Psi', 'Nova', 'Quantum', 'Cosmic', 'Astro', 'Stellar', 'Nebula', 'Void', 'Null',
    'Zero', 'Omega', 'Alpha', 'Gamma', 'Delta', 'Sigma', 'Theta', 'Neon', 'Photon', 'Proton',
    'Neutron', 'Quark', 'Muon', 'Cyber', 'Neural', 'Synth', 'Holo', 'Digital', 'Vector', 'Matrix'
  ],
  dragon: [
    'Draco', 'Rex', 'Wyrm', 'Ancient', 'Drake', 'Wyvern', 'Serpent', 'Scale', 'Fang', 'Claw',
    'Wing', 'Tail', 'Horn', 'Spine', 'Saurian', 'Dino', 'Raptor', 'Tyran', 'Mega', 'Apex',
    'Prime', 'Ultra', 'Hyper', 'Super', 'Grand', 'Royal', 'Emperor', 'King', 'Lord', 'Master'
  ]
};

const ELEMENT_SUFFIXES: Record<ElementType, string[]> = {
  fire: [
    'ion', 'ite', 'flux', 'core', 'fang', 'claw', 'drake', 'roid', 'ling', 'kin',
    'byte', 'bit', 'tron', 'arc', 'wave', 'burst', 'vex', 'maw', 'zor', 'max',
    'burn', 'ash', 'char', 'blaze', 'spark', 'flare', 'nova', 'fury', 'rage', 'strike'
  ],
  water: [
    'wave', 'stream', 'pulse', 'fin', 'gill', 'scale', 'tail', 'tide', 'flow', 'splash',
    'drop', 'mist', 'frost', 'ice', 'chill', 'freeze', 'slush', 'pool', 'lake', 'sea',
    'reef', 'shell', 'pearl', 'coral', 'foam', 'spray', 'surge', 'current', 'depth', 'abyss'
  ],
  grass: [
    'sprout', 'vine', 'seed', 'leaf', 'root', 'thorn', 'bloom', 'petal', 'bud', 'stem',
    'bark', 'moss', 'fern', 'frond', 'spore', 'pollen', 'nectar', 'sap', 'wood', 'grove',
    'growth', 'flora', 'fauna', 'wild', 'nature', 'green', 'verdure', 'thicket', 'canopy', 'branch'
  ],
  wind: [
    'wing', 'breeze', 'gale', 'gust', 'draft', 'blow', 'flow', 'stream', 'current', 'lift',
    'soar', 'glide', 'swift', 'quick', 'flash', 'dash', 'rush', 'zoom', 'blur', 'speed',
    'storm', 'squall', 'whirl', 'spin', 'twist', 'spiral', 'vortex', 'cyclone', 'tornado', 'tempest'
  ],
  electric: [
    'arc', 'charge', 'bolt', 'shock', 'zap', 'jolt', 'pulse', 'surge', 'spark', 'flash',
    'strike', 'storm', 'thunder', 'static', 'current', 'amp', 'watt', 'volt', 'ohm', 'circuit',
    'wire', 'coil', 'node', 'grid', 'power', 'energy', 'force', 'beam', 'ray', 'wave'
  ],
  earth: [
    'rock', 'shard', 'quake', 'stone', 'gem', 'ore', 'metal', 'iron', 'steel', 'titan',
    'golem', 'giant', 'colossus', 'mountain', 'peak', 'cliff', 'cave', 'crystal', 'diamond', 'ruby',
    'sapphire', 'emerald', 'topaz', 'opal', 'jade', 'onyx', 'granite', 'marble', 'slate', 'basalt'
  ],
  plasma: [
    'flux', 'wave', 'pulse', 'beam', 'ray', 'core', 'node', 'link', 'net', 'web',
    'grid', 'matrix', 'vector', 'code', 'data', 'byte', 'bit', 'chip', 'drive', 'sync',
    'phase', 'shift', 'warp', 'rift', 'void', 'null', 'zero', 'infinity', 'nexus', 'portal'
  ],
  dragon: [
    'fang', 'scale', 'wing', 'claw', 'tail', 'horn', 'spine', 'breath', 'fire', 'fury',
    'rage', 'wrath', 'might', 'power', 'force', 'strike', 'slash', 'crush', 'roar', 'call',
    'lord', 'king', 'emperor', 'sovereign', 'titan', 'beast', 'monster', 'legend', 'myth', 'saga'
  ]
};

const LEGENDARY_DRAGONS: Omit<InsertSpecies, 'id'>[] = [
  {
    name: 'Pyrosaur Rex',
    element: 'fire',
    rarity: 'legendary',
    baseHp: 35,
    baseAttack: 22,
    baseDefense: 18,
    spriteBase: 'fire',
    spriteVariant: 15,
    isLegendaryDragon: true
  },
  {
    name: 'Hydralord Prime',
    element: 'water',
    rarity: 'legendary',
    baseHp: 38,
    baseAttack: 18,
    baseDefense: 19,
    spriteBase: 'water',
    spriteVariant: 15,
    isLegendaryDragon: true
  },
  {
    name: 'Floravern Ancient',
    element: 'grass',
    rarity: 'legendary',
    baseHp: 36,
    baseAttack: 19,
    baseDefense: 20,
    spriteBase: 'grass',
    spriteVariant: 15,
    isLegendaryDragon: true
  },
  {
    name: 'Aerostorm Alpha',
    element: 'wind',
    rarity: 'legendary',
    baseHp: 32,
    baseAttack: 24,
    baseDefense: 18,
    spriteBase: 'wind',
    spriteVariant: 15,
    isLegendaryDragon: true
  },
  {
    name: 'Voltdrake Omega',
    element: 'electric',
    rarity: 'legendary',
    baseHp: 33,
    baseAttack: 25,
    baseDefense: 17,
    spriteBase: 'electric',
    spriteVariant: 15,
    isLegendaryDragon: true
  },
  {
    name: 'Terrawyrm Titan',
    element: 'earth',
    rarity: 'legendary',
    baseHp: 40,
    baseAttack: 16,
    baseDefense: 19,
    spriteBase: 'earth',
    spriteVariant: 15,
    isLegendaryDragon: true
  },
  {
    name: 'Neurodragon Core',
    element: 'plasma',
    rarity: 'legendary',
    baseHp: 34,
    baseAttack: 23,
    baseDefense: 18,
    spriteBase: 'plasma',
    spriteVariant: 15,
    isLegendaryDragon: true
  },
  {
    name: 'Draconis Eternal',
    element: 'dragon',
    rarity: 'legendary',
    baseHp: 37,
    baseAttack: 21,
    baseDefense: 17,
    spriteBase: 'dragon',
    spriteVariant: 15,
    isLegendaryDragon: true
  }
];

function generateBaseStats(rarity: RarityType, seed: number): { hp: number; attack: number; defense: number } {
  const maxTotal = RARITY_MAX_STATS[rarity];
  const variance = seed % 6;
  const total = maxTotal - variance;
  
  const hpRatio = 0.4 + ((seed % 15) / 100);
  const hp = Math.floor(total * hpRatio);
  const remaining = total - hp;
  const attackRatio = 0.3 + ((seed % 40) / 100);
  const attack = Math.floor(remaining * attackRatio);
  const defense = remaining - attack;
  
  return { hp: Math.max(hp, 5), attack: Math.max(attack, 3), defense: Math.max(defense, 3) };
}

function generateSpeciesName(element: ElementType, index: number, usedNames: Set<string>): string {
  const prefixes = ELEMENT_PREFIXES[element];
  const suffixes = ELEMENT_SUFFIXES[element];
  
  const prefixIndex = index % prefixes.length;
  const suffixIndex = Math.floor(index / prefixes.length) % suffixes.length;
  
  let name = prefixes[prefixIndex] + suffixes[suffixIndex];
  
  if (usedNames.has(name.toLowerCase())) {
    const modifiers = ['X', 'Z', 'V', 'Max', 'Neo', 'Prime', 'Ultra', 'Mega', 'Alpha', 'Beta', 'Omega', 'Zero', 'One', 'Two', 'Three'];
    const modIndex = Math.floor(index / (prefixes.length * suffixes.length)) % modifiers.length;
    name = name + modifiers[modIndex];
  }
  
  return name;
}

function generateAllSpecies(): Omit<InsertSpecies, 'id'>[] {
  const species: Omit<InsertSpecies, 'id'>[] = [];
  const usedNames = new Set<string>();
  
  LEGENDARY_DRAGONS.forEach(legendary => {
    usedNames.add(legendary.name.toLowerCase());
  });
  
  const elements: ElementType[] = ['fire', 'water', 'grass', 'wind', 'electric', 'earth', 'plasma', 'dragon'];
  
  const distribution = {
    common: 75,
    uncommon: 35,
    rare: 14
  };
  
  let globalIndex = 0;
  
  elements.forEach((element, elementIndex) => {
    let elementSpeciesIndex = 0;
    
    (['common', 'uncommon', 'rare'] as const).forEach(rarity => {
      const count = distribution[rarity];
      
      for (let i = 0; i < count; i++) {
        const name = generateSpeciesName(element, elementSpeciesIndex, usedNames);
        usedNames.add(name.toLowerCase());
        
        const seed = globalIndex * 17 + elementIndex * 31 + i * 7;
        const stats = generateBaseStats(rarity, seed);
        
        species.push({
          name,
          element,
          rarity,
          baseHp: stats.hp,
          baseAttack: stats.attack,
          baseDefense: stats.defense,
          spriteBase: element,
          spriteVariant: i % 16,
          isLegendaryDragon: false
        });
        
        elementSpeciesIndex++;
        globalIndex++;
      }
    });
  });
  
  return [...species, ...LEGENDARY_DRAGONS];
}

export const SPECIES_DATA: Omit<InsertSpecies, 'id'>[] = generateAllSpecies();

export function getSpeciesByElement(element: ElementType): Omit<InsertSpecies, 'id'>[] {
  return SPECIES_DATA.filter(s => s.element === element);
}

export function getSpeciesByRarity(rarity: RarityType): Omit<InsertSpecies, 'id'>[] {
  return SPECIES_DATA.filter(s => s.rarity === rarity);
}

export function getRandomSpecies(element?: ElementType, rarity?: RarityType): Omit<InsertSpecies, 'id'> {
  let filtered = SPECIES_DATA;
  
  if (element) {
    filtered = filtered.filter(s => s.element === element);
  }
  if (rarity) {
    filtered = filtered.filter(s => s.rarity === rarity);
  }
  
  return filtered[Math.floor(Math.random() * filtered.length)];
}

export function getLegendaryDragons(): Omit<InsertSpecies, 'id'>[] {
  return SPECIES_DATA.filter(s => s.isLegendaryDragon === true);
}

export function getSpeciesByName(name: string): Omit<InsertSpecies, 'id'> | undefined {
  return SPECIES_DATA.find(s => s.name.toLowerCase() === name.toLowerCase());
}

export function getSpeciesCount(): { total: number; byRarity: Record<RarityType, number>; byElement: Record<ElementType, number> } {
  const byRarity: Record<RarityType, number> = { common: 0, uncommon: 0, rare: 0, legendary: 0 };
  const byElement: Record<ElementType, number> = { fire: 0, water: 0, grass: 0, wind: 0, electric: 0, earth: 0, plasma: 0, dragon: 0 };
  
  SPECIES_DATA.forEach(s => {
    byRarity[s.rarity as RarityType]++;
    byElement[s.element as ElementType]++;
  });
  
  return { total: SPECIES_DATA.length, byRarity, byElement };
}
