import { InsertMove } from "@shared/schema";

export type ElementType = 'fire' | 'water' | 'grass' | 'wind' | 'electric' | 'earth' | 'plasma' | 'dragon';
export type StatusEffectType = 'paralysis' | 'burn' | 'poison' | 'frozen' | 'sleep';

export const ELEMENTAL_WEAKNESSES: Record<ElementType, ElementType[]> = {
  fire: ['water', 'earth'],
  water: ['grass', 'electric'],
  grass: ['fire', 'wind'],
  wind: ['electric', 'earth'],
  electric: ['earth'],
  earth: ['water', 'grass'],
  plasma: ['earth', 'dragon'],
  dragon: ['dragon', 'plasma'],
};

export const ELEMENTAL_RESISTANCES: Record<ElementType, ElementType[]> = {
  fire: ['grass', 'wind'],
  water: ['fire', 'earth'],
  grass: ['water', 'electric', 'earth'],
  wind: ['grass'],
  electric: ['wind', 'water'],
  earth: ['electric', 'fire'],
  plasma: ['electric', 'wind'],
  dragon: ['fire', 'water', 'grass', 'electric'],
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

export const STATUS_EFFECTS = {
  paralysis: {
    name: 'Paralysis',
    description: '25% speed reduction, 25% chance to skip turn',
    speedModifier: 0.75,
    skipChance: 0.25,
    damagePerTurn: 0,
    attackModifier: 1,
  },
  burn: {
    name: 'Burn',
    description: '5% max HP damage per turn, 25% attack reduction',
    speedModifier: 1,
    skipChance: 0,
    damagePerTurn: 0.05,
    attackModifier: 0.75,
  },
  poison: {
    name: 'Poison',
    description: '10% max HP damage per turn',
    speedModifier: 1,
    skipChance: 0,
    damagePerTurn: 0.10,
    attackModifier: 1,
  },
  frozen: {
    name: 'Frozen',
    description: 'Skip turn, 20% chance to thaw each turn',
    speedModifier: 0,
    skipChance: 1,
    thawChance: 0.20,
    damagePerTurn: 0,
    attackModifier: 1,
  },
  sleep: {
    name: 'Sleep',
    description: 'Skip 2-4 turns, wake on hit',
    speedModifier: 0,
    skipChance: 1,
    minTurns: 2,
    maxTurns: 4,
    wakeOnHit: true,
    damagePerTurn: 0,
    attackModifier: 1,
  },
};

export const MOVES_DATA: Omit<InsertMove, 'id'>[] = [
  // ========================================
  // FIRE MOVES (10 moves) - Status: Burn
  // ========================================
  {
    name: "Ember Spark",
    element: "fire",
    basePower: 3,
    accuracy: 100,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 1,
    description: "A tiny spark of digital fire"
  },
  {
    name: "Thermal Ping",
    element: "fire",
    basePower: 4,
    accuracy: 100,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 1,
    description: "Sends a heated signal pulse at the target"
  },
  {
    name: "Flame Byte",
    element: "fire",
    basePower: 5,
    accuracy: 95,
    effectType: "status",
    effectName: "burn",
    effectChance: 10,
    levelRequirement: 2,
    description: "A small flame that corrupts target data"
  },
  {
    name: "Heat Protocol",
    element: "fire",
    basePower: 6,
    accuracy: 95,
    effectType: "status",
    effectName: "burn",
    effectChance: 15,
    levelRequirement: 3,
    description: "Executes a heating sequence on the target"
  },
  {
    name: "Burn Cache",
    element: "fire",
    basePower: 7,
    accuracy: 90,
    effectType: "status",
    effectName: "burn",
    effectChance: 20,
    levelRequirement: 4,
    description: "Overheats the target's memory cache"
  },
  {
    name: "Inferno Core",
    element: "fire",
    basePower: 8,
    accuracy: 90,
    effectType: "status",
    effectName: "burn",
    effectChance: 25,
    levelRequirement: 5,
    description: "Ignites the target's central processing core"
  },
  {
    name: "Magma Surge",
    element: "fire",
    basePower: 10,
    accuracy: 85,
    effectType: "status",
    effectName: "burn",
    effectChance: 30,
    levelRequirement: 6,
    description: "A molten wave of liquid fire engulfs the target"
  },
  {
    name: "Plasma Torch",
    element: "fire",
    basePower: 11,
    accuracy: 85,
    effectType: "status",
    effectName: "burn",
    effectChance: 25,
    levelRequirement: 7,
    description: "A concentrated beam of super-heated plasma"
  },
  {
    name: "Solar Flare",
    element: "fire",
    basePower: 13,
    accuracy: 80,
    effectType: "status",
    effectName: "burn",
    effectChance: 35,
    levelRequirement: 9,
    description: "Channels the power of a miniature sun"
  },
  {
    name: "Supernova Burst",
    element: "fire",
    basePower: 15,
    accuracy: 75,
    effectType: "status",
    effectName: "burn",
    effectChance: 40,
    levelRequirement: 10,
    description: "Unleashes explosive stellar energy"
  },

  // ========================================
  // WATER MOVES (10 moves) - Status: Frozen
  // ========================================
  {
    name: "Hydro Jet",
    element: "water",
    basePower: 3,
    accuracy: 100,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 1,
    description: "A quick burst of pressurized water"
  },
  {
    name: "Aqua Pulse",
    element: "water",
    basePower: 4,
    accuracy: 100,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 1,
    description: "A rippling wave of aquatic energy"
  },
  {
    name: "Frost Byte",
    element: "water",
    basePower: 5,
    accuracy: 95,
    effectType: "status",
    effectName: "frozen",
    effectChance: 10,
    levelRequirement: 2,
    description: "Chilling data stream that may freeze"
  },
  {
    name: "Ice Shard",
    element: "water",
    basePower: 6,
    accuracy: 95,
    effectType: "status",
    effectName: "frozen",
    effectChance: 15,
    levelRequirement: 3,
    description: "Sharp crystalline ice projectiles"
  },
  {
    name: "Cryo Stream",
    element: "water",
    basePower: 7,
    accuracy: 90,
    effectType: "status",
    effectName: "frozen",
    effectChance: 20,
    levelRequirement: 4,
    description: "A continuous beam of freezing liquid"
  },
  {
    name: "Tidal Crash",
    element: "water",
    basePower: 8,
    accuracy: 90,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 5,
    description: "A powerful wave crashes into the target"
  },
  {
    name: "Blizzard Storm",
    element: "water",
    basePower: 10,
    accuracy: 85,
    effectType: "status",
    effectName: "frozen",
    effectChance: 25,
    levelRequirement: 6,
    description: "A howling storm of ice and snow"
  },
  {
    name: "Glacier Impact",
    element: "water",
    basePower: 11,
    accuracy: 85,
    effectType: "status",
    effectName: "frozen",
    effectChance: 30,
    levelRequirement: 7,
    description: "Summons a massive ice formation to crush foes"
  },
  {
    name: "Absolute Zero",
    element: "water",
    basePower: 13,
    accuracy: 80,
    effectType: "status",
    effectName: "frozen",
    effectChance: 35,
    levelRequirement: 9,
    description: "Drops temperature to theoretical minimum"
  },
  {
    name: "Tsunami Core",
    element: "water",
    basePower: 15,
    accuracy: 75,
    effectType: "status",
    effectName: "frozen",
    effectChance: 20,
    levelRequirement: 10,
    description: "An overwhelming deluge of frozen fury"
  },

  // ========================================
  // GRASS MOVES (10 moves) - Status: Poison, Sleep
  // ========================================
  {
    name: "Vine Lash",
    element: "grass",
    basePower: 3,
    accuracy: 100,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 1,
    description: "Strikes with a quick vine whip"
  },
  {
    name: "Leaf Blade",
    element: "grass",
    basePower: 4,
    accuracy: 100,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 1,
    description: "A sharp leaf cuts through defenses"
  },
  {
    name: "Toxic Spore",
    element: "grass",
    basePower: 5,
    accuracy: 95,
    effectType: "status",
    effectName: "poison",
    effectChance: 25,
    levelRequirement: 2,
    description: "Releases poisonous spores into the air"
  },
  {
    name: "Nature Pulse",
    element: "grass",
    basePower: 6,
    accuracy: 95,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 3,
    description: "A wave of natural energy"
  },
  {
    name: "Sleep Pollen",
    element: "grass",
    basePower: 4,
    accuracy: 85,
    effectType: "status",
    effectName: "sleep",
    effectChance: 50,
    levelRequirement: 4,
    description: "Releases drowsy pollen that induces sleep"
  },
  {
    name: "Root Bind",
    element: "grass",
    basePower: 7,
    accuracy: 90,
    effectType: "status",
    effectName: "poison",
    effectChance: 20,
    levelRequirement: 5,
    description: "Entangles target with venomous roots"
  },
  {
    name: "Venom Strike",
    element: "grass",
    basePower: 9,
    accuracy: 90,
    effectType: "status",
    effectName: "poison",
    effectChance: 35,
    levelRequirement: 6,
    description: "A powerful attack laced with toxins"
  },
  {
    name: "Bio Drain",
    element: "grass",
    basePower: 10,
    accuracy: 85,
    effectType: "heal",
    effectName: null,
    effectChance: 100,
    levelRequirement: 7,
    description: "Drains life force from the target"
  },
  {
    name: "Hibernate Mist",
    element: "grass",
    basePower: 6,
    accuracy: 80,
    effectType: "status",
    effectName: "sleep",
    effectChance: 65,
    levelRequirement: 8,
    description: "A thick mist that induces deep slumber"
  },
  {
    name: "Gaia Force",
    element: "grass",
    basePower: 15,
    accuracy: 75,
    effectType: "status",
    effectName: "poison",
    effectChance: 30,
    levelRequirement: 10,
    description: "Channels the raw power of nature itself"
  },

  // ========================================
  // WIND MOVES (10 moves)
  // ========================================
  {
    name: "Gust",
    element: "wind",
    basePower: 3,
    accuracy: 100,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 1,
    description: "A quick gust of wind"
  },
  {
    name: "Air Cutter",
    element: "wind",
    basePower: 4,
    accuracy: 100,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 1,
    description: "Sharp blades of compressed air"
  },
  {
    name: "Wind Slash",
    element: "wind",
    basePower: 5,
    accuracy: 95,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 2,
    description: "A razor-sharp wind attack"
  },
  {
    name: "Cyclone Spin",
    element: "wind",
    basePower: 6,
    accuracy: 95,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 3,
    description: "Spins into a small cyclone"
  },
  {
    name: "Sonic Boom",
    element: "wind",
    basePower: 7,
    accuracy: 90,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 4,
    description: "Breaks the sound barrier with explosive force"
  },
  {
    name: "Aero Blade",
    element: "wind",
    basePower: 8,
    accuracy: 90,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 5,
    description: "A blade of pure condensed air"
  },
  {
    name: "Hurricane",
    element: "wind",
    basePower: 10,
    accuracy: 85,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 6,
    description: "Summons a devastating hurricane"
  },
  {
    name: "Tempest Fury",
    element: "wind",
    basePower: 11,
    accuracy: 85,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 7,
    description: "Unleashes the rage of a great storm"
  },
  {
    name: "Vortex Core",
    element: "wind",
    basePower: 13,
    accuracy: 80,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 9,
    description: "Creates a powerful vortex that pulls in all"
  },
  {
    name: "Typhoon Strike",
    element: "wind",
    basePower: 15,
    accuracy: 75,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 10,
    description: "The ultimate wind technique"
  },

  // ========================================
  // ELECTRIC MOVES (10 moves) - Status: Paralysis
  // ========================================
  {
    name: "Static Shock",
    element: "electric",
    basePower: 3,
    accuracy: 100,
    effectType: "status",
    effectName: "paralysis",
    effectChance: 10,
    levelRequirement: 1,
    description: "A small static discharge"
  },
  {
    name: "Spark",
    element: "electric",
    basePower: 4,
    accuracy: 100,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 1,
    description: "Releases a quick electrical spark"
  },
  {
    name: "Thunder Jolt",
    element: "electric",
    basePower: 5,
    accuracy: 95,
    effectType: "status",
    effectName: "paralysis",
    effectChance: 15,
    levelRequirement: 2,
    description: "A jolt of electricity shocks the target"
  },
  {
    name: "Volt Surge",
    element: "electric",
    basePower: 6,
    accuracy: 95,
    effectType: "status",
    effectName: "paralysis",
    effectChance: 20,
    levelRequirement: 3,
    description: "A surge of electrical energy"
  },
  {
    name: "Circuit Break",
    element: "electric",
    basePower: 7,
    accuracy: 90,
    effectType: "status",
    effectName: "paralysis",
    effectChance: 25,
    levelRequirement: 4,
    description: "Overloads the target's neural circuits"
  },
  {
    name: "Lightning Bolt",
    element: "electric",
    basePower: 8,
    accuracy: 90,
    effectType: "status",
    effectName: "paralysis",
    effectChance: 20,
    levelRequirement: 5,
    description: "A powerful bolt of lightning"
  },
  {
    name: "Discharge",
    element: "electric",
    basePower: 10,
    accuracy: 85,
    effectType: "status",
    effectName: "paralysis",
    effectChance: 30,
    levelRequirement: 6,
    description: "Releases all stored electrical energy"
  },
  {
    name: "Thunder Wave",
    element: "electric",
    basePower: 5,
    accuracy: 90,
    effectType: "status",
    effectName: "paralysis",
    effectChance: 75,
    levelRequirement: 7,
    description: "A wave of electricity designed to paralyze"
  },
  {
    name: "Plasma Storm",
    element: "electric",
    basePower: 13,
    accuracy: 80,
    effectType: "status",
    effectName: "paralysis",
    effectChance: 35,
    levelRequirement: 9,
    description: "A storm of electrically charged plasma"
  },
  {
    name: "Gigavolt Havoc",
    element: "electric",
    basePower: 15,
    accuracy: 75,
    effectType: "status",
    effectName: "paralysis",
    effectChance: 40,
    levelRequirement: 10,
    description: "Devastating electrical devastation"
  },

  // ========================================
  // EARTH MOVES (10 moves)
  // ========================================
  {
    name: "Rock Throw",
    element: "earth",
    basePower: 3,
    accuracy: 100,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 1,
    description: "Hurls a small rock at the target"
  },
  {
    name: "Sand Strike",
    element: "earth",
    basePower: 4,
    accuracy: 100,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 1,
    description: "Launches a stream of coarse sand"
  },
  {
    name: "Ground Pound",
    element: "earth",
    basePower: 5,
    accuracy: 95,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 2,
    description: "Slams the ground with tremendous force"
  },
  {
    name: "Stone Edge",
    element: "earth",
    basePower: 6,
    accuracy: 95,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 3,
    description: "Sharp stones slice through the air"
  },
  {
    name: "Tremor",
    element: "earth",
    basePower: 7,
    accuracy: 90,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 4,
    description: "Creates a localized earthquake"
  },
  {
    name: "Boulder Smash",
    element: "earth",
    basePower: 8,
    accuracy: 90,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 5,
    description: "Crushes the target with a massive boulder"
  },
  {
    name: "Seismic Slam",
    element: "earth",
    basePower: 10,
    accuracy: 85,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 6,
    description: "A devastating seismic attack"
  },
  {
    name: "Landslide",
    element: "earth",
    basePower: 11,
    accuracy: 85,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 7,
    description: "Triggers a massive landslide"
  },
  {
    name: "Earthquake",
    element: "earth",
    basePower: 13,
    accuracy: 80,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 9,
    description: "Shakes the very foundation of the battlefield"
  },
  {
    name: "Tectonic Fury",
    element: "earth",
    basePower: 15,
    accuracy: 75,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 10,
    description: "Channels the power of shifting tectonic plates"
  },

  // ========================================
  // PLASMA MOVES (10 moves) - Status: Poison
  // ========================================
  {
    name: "Energy Ping",
    element: "plasma",
    basePower: 3,
    accuracy: 100,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 1,
    description: "A small pulse of raw energy"
  },
  {
    name: "Ion Burst",
    element: "plasma",
    basePower: 4,
    accuracy: 100,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 1,
    description: "Releases a burst of ionized particles"
  },
  {
    name: "Neural Strike",
    element: "plasma",
    basePower: 5,
    accuracy: 95,
    effectType: "status",
    effectName: "poison",
    effectChance: 15,
    levelRequirement: 2,
    description: "Disrupts neural pathways with toxic energy"
  },
  {
    name: "Plasma Shot",
    element: "plasma",
    basePower: 6,
    accuracy: 95,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 3,
    description: "Fires a concentrated plasma projectile"
  },
  {
    name: "Radiation Pulse",
    element: "plasma",
    basePower: 7,
    accuracy: 90,
    effectType: "status",
    effectName: "poison",
    effectChance: 25,
    levelRequirement: 4,
    description: "Emits harmful radiation waves"
  },
  {
    name: "Fusion Beam",
    element: "plasma",
    basePower: 8,
    accuracy: 90,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 5,
    description: "A beam of fused particle energy"
  },
  {
    name: "Toxic Blast",
    element: "plasma",
    basePower: 10,
    accuracy: 85,
    effectType: "status",
    effectName: "poison",
    effectChance: 35,
    levelRequirement: 6,
    description: "An explosion of toxic plasma"
  },
  {
    name: "Particle Wave",
    element: "plasma",
    basePower: 11,
    accuracy: 85,
    effectType: "status",
    effectName: "poison",
    effectChance: 25,
    levelRequirement: 7,
    description: "A wave of destabilized particles"
  },
  {
    name: "Neutron Bomb",
    element: "plasma",
    basePower: 13,
    accuracy: 80,
    effectType: "status",
    effectName: "poison",
    effectChance: 40,
    levelRequirement: 9,
    description: "Releases devastating neutron radiation"
  },
  {
    name: "Antimatter Surge",
    element: "plasma",
    basePower: 15,
    accuracy: 75,
    effectType: "status",
    effectName: "poison",
    effectChance: 45,
    levelRequirement: 10,
    description: "Unleashes pure antimatter destruction"
  },

  // ========================================
  // DRAGON MOVES (10 moves) - Mixed Status
  // ========================================
  {
    name: "Dragon Scratch",
    element: "dragon",
    basePower: 3,
    accuracy: 100,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 1,
    description: "A quick scratch with dragon claws"
  },
  {
    name: "Scale Strike",
    element: "dragon",
    basePower: 4,
    accuracy: 100,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 1,
    description: "Strikes with hardened dragon scales"
  },
  {
    name: "Dragon Rage",
    element: "dragon",
    basePower: 5,
    accuracy: 95,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 2,
    description: "Channels draconic fury into an attack"
  },
  {
    name: "Draco Breath",
    element: "dragon",
    basePower: 6,
    accuracy: 95,
    effectType: "status",
    effectName: "paralysis",
    effectChance: 20,
    levelRequirement: 3,
    description: "Exhales paralyzing dragon breath"
  },
  {
    name: "Wyvern Claw",
    element: "dragon",
    basePower: 7,
    accuracy: 90,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 4,
    description: "Slashes with sharp wyvern talons"
  },
  {
    name: "Dragon Pulse",
    element: "dragon",
    basePower: 8,
    accuracy: 90,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 5,
    description: "A shockwave of draconic energy"
  },
  {
    name: "Ancient Power",
    element: "dragon",
    basePower: 10,
    accuracy: 85,
    effectType: "buff",
    effectName: null,
    effectChance: 20,
    levelRequirement: 6,
    description: "Channels primordial dragon power"
  },
  {
    name: "Draco Meteor",
    element: "dragon",
    basePower: 12,
    accuracy: 85,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 7,
    description: "Summons meteors imbued with dragon energy"
  },
  {
    name: "Dragon Force",
    element: "dragon",
    basePower: 13,
    accuracy: 80,
    effectType: null,
    effectName: null,
    effectChance: 0,
    levelRequirement: 9,
    description: "The raw power of an ancient dragon"
  },
  {
    name: "Oblivion Wing",
    element: "dragon",
    basePower: 15,
    accuracy: 75,
    effectType: "heal",
    effectName: null,
    effectChance: 100,
    levelRequirement: 10,
    description: "A devastating attack that absorbs life force"
  },
];

export function getMovesForElementAndLevel(element: string, level: number): string[] {
  const availableMoves = MOVES_DATA
    .filter(m => m.element === element && (m.levelRequirement ?? 1) <= level)
    .sort((a, b) => (b.basePower ?? 0) - (a.basePower ?? 0));
  
  return availableMoves
    .slice(0, 4)
    .map(m => m.name);
}

export function getMoveByName(name: string): Omit<InsertMove, 'id'> | undefined {
  return MOVES_DATA.find(m => m.name.toLowerCase() === name.toLowerCase());
}

export function getMovesForElement(element: string): Omit<InsertMove, 'id'>[] {
  return MOVES_DATA.filter(m => m.element === element);
}

export function getMovesWithStatusEffect(effect: StatusEffectType): Omit<InsertMove, 'id'>[] {
  return MOVES_DATA.filter(m => m.effectName === effect);
}

export function getBasicMovesForElement(element: string): string[] {
  return MOVES_DATA
    .filter(m => m.element === element && (m.levelRequirement ?? 1) <= 2)
    .map(m => m.name);
}

export function getTypeEffectiveness(attackerElement: ElementType, defenderElement: ElementType): number {
  return TYPE_EFFECTIVENESS[attackerElement]?.[defenderElement] ?? 1;
}

export function isWeakTo(defenderElement: ElementType, attackerElement: ElementType): boolean {
  return ELEMENTAL_WEAKNESSES[defenderElement]?.includes(attackerElement) ?? false;
}

export function isResistantTo(defenderElement: ElementType, attackerElement: ElementType): boolean {
  return ELEMENTAL_RESISTANCES[defenderElement]?.includes(attackerElement) ?? false;
}

export function calculateMoveDamage(
  basePower: number,
  attackerAttack: number,
  defenderDefense: number,
  attackerElement: ElementType,
  defenderElement: ElementType,
  attackerLevel: number
): { damage: number; effectiveness: number; isCritical: boolean } {
  const effectiveness = getTypeEffectiveness(attackerElement, defenderElement);
  
  const criticalChance = 0.0625;
  const isCritical = Math.random() < criticalChance;
  const criticalMultiplier = isCritical ? 1.5 : 1;
  
  const levelModifier = 1 + (attackerLevel - 1) * 0.02;
  
  const baseDamage = Math.max(1, 
    (basePower + attackerAttack * 0.5 - defenderDefense * 0.3) * levelModifier
  );
  
  const damage = Math.floor(baseDamage * effectiveness * criticalMultiplier);
  
  return {
    damage: Math.max(1, damage),
    effectiveness,
    isCritical
  };
}

export const MOVE_NAMES_BY_ELEMENT: Record<ElementType, string[]> = {
  fire: MOVES_DATA.filter(m => m.element === 'fire').map(m => m.name),
  water: MOVES_DATA.filter(m => m.element === 'water').map(m => m.name),
  grass: MOVES_DATA.filter(m => m.element === 'grass').map(m => m.name),
  wind: MOVES_DATA.filter(m => m.element === 'wind').map(m => m.name),
  electric: MOVES_DATA.filter(m => m.element === 'electric').map(m => m.name),
  earth: MOVES_DATA.filter(m => m.element === 'earth').map(m => m.name),
  plasma: MOVES_DATA.filter(m => m.element === 'plasma').map(m => m.name),
  dragon: MOVES_DATA.filter(m => m.element === 'dragon').map(m => m.name),
};
