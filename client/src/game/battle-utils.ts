import { ElementType, StatusEffect, StatusState, Pokemon } from './types';

export type StatusEffectType = 'paralysis' | 'burn' | 'poison' | 'frozen' | 'sleep';

export interface StatusEffectConfig {
  name: string;
  description: string;
  skipChance: number;
  attackModifier: number;
  defenseModifier: number;
  damagePerTurn: number;
  thawChance?: number;
  wakeOnHit?: boolean;
  minTurns?: number;
  maxTurns?: number;
  icon: string;
  color: string;
}

export const STATUS_EFFECTS: Record<StatusEffectType, StatusEffectConfig> = {
  paralysis: {
    name: 'Paralysis',
    description: '25% chance to skip turn',
    skipChance: 0.25,
    attackModifier: 1.0,
    defenseModifier: 1.0,
    damagePerTurn: 0,
    icon: '⚡',
    color: '#facc15',
  },
  burn: {
    name: 'Burn',
    description: '5% max HP damage, 25% attack reduction',
    skipChance: 0,
    attackModifier: 0.75,
    defenseModifier: 1.0,
    damagePerTurn: 0.05,
    icon: '🔥',
    color: '#ef4444',
  },
  poison: {
    name: 'Poison',
    description: '10% max HP damage per turn',
    skipChance: 0,
    attackModifier: 1.0,
    defenseModifier: 1.0,
    damagePerTurn: 0.10,
    icon: '☠️',
    color: '#a855f7',
  },
  frozen: {
    name: 'Frozen',
    description: 'Skip turn, 20% chance to thaw',
    skipChance: 1.0,
    attackModifier: 1.0,
    defenseModifier: 1.0,
    damagePerTurn: 0,
    thawChance: 0.20,
    icon: '❄️',
    color: '#60a5fa',
  },
  sleep: {
    name: 'Sleep',
    description: 'Skip 2-4 turns, wake on hit',
    skipChance: 1.0,
    attackModifier: 1.0,
    defenseModifier: 1.0,
    damagePerTurn: 0,
    wakeOnHit: true,
    minTurns: 2,
    maxTurns: 4,
    icon: '💤',
    color: '#6366f1',
  },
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

export interface MoveData {
  name: string;
  element: ElementType;
  basePower: number;
  accuracy: number;
  effectType: string | null;
  effectName: StatusEffectType | null;
  effectChance: number;
  levelRequirement: number;
  description: string;
}

export const STARTER_MOVES: MoveData[] = [
  { name: "Hop", element: "grass", basePower: 1, accuracy: 100, effectType: null, effectName: null, effectChance: 0, levelRequirement: 1, description: "A simple hop attack. Very weak but reliable." },
  { name: "Growl", element: "wind", basePower: 0, accuracy: 100, effectType: null, effectName: null, effectChance: 0, levelRequirement: 1, description: "Intimidates the opponent. Does no damage." },
  { name: "Leer", element: "fire", basePower: 0, accuracy: 100, effectType: null, effectName: null, effectChance: 0, levelRequirement: 1, description: "A scary stare. Does no damage." },
  { name: "Tail Whip", element: "water", basePower: 0, accuracy: 100, effectType: null, effectName: null, effectChance: 0, levelRequirement: 1, description: "Wags tail cutely. Does no damage." },
  { name: "Scratch", element: "earth", basePower: 1, accuracy: 100, effectType: null, effectName: null, effectChance: 0, levelRequirement: 1, description: "A basic scratch attack." },
  { name: "Tackle", element: "earth", basePower: 2, accuracy: 100, effectType: null, effectName: null, effectChance: 0, levelRequirement: 1, description: "A basic tackle. Low damage but reliable." },
  { name: "Focus", element: "plasma", basePower: 0, accuracy: 100, effectType: null, effectName: null, effectChance: 0, levelRequirement: 1, description: "Concentrates power. Does no damage." },
  { name: "Glare", element: "electric", basePower: 0, accuracy: 100, effectType: null, effectName: null, effectChance: 0, levelRequirement: 1, description: "An intimidating stare. Does no damage." },
];

export const MOVES_DATA: MoveData[] = [
  ...STARTER_MOVES,
  { name: "Ember Spark", element: "fire", basePower: 3, accuracy: 100, effectType: null, effectName: null, effectChance: 0, levelRequirement: 1, description: "A tiny spark of digital fire" },
  { name: "Thermal Ping", element: "fire", basePower: 4, accuracy: 100, effectType: null, effectName: null, effectChance: 0, levelRequirement: 1, description: "Sends a heated signal pulse at the target" },
  { name: "Flame Byte", element: "fire", basePower: 5, accuracy: 95, effectType: "status", effectName: "burn", effectChance: 10, levelRequirement: 2, description: "A small flame that corrupts target data" },
  { name: "Heat Protocol", element: "fire", basePower: 6, accuracy: 95, effectType: "status", effectName: "burn", effectChance: 15, levelRequirement: 3, description: "Executes a heating sequence on the target" },
  { name: "Burn Cache", element: "fire", basePower: 7, accuracy: 90, effectType: "status", effectName: "burn", effectChance: 20, levelRequirement: 4, description: "Overheats the target's memory cache" },
  { name: "Inferno Core", element: "fire", basePower: 8, accuracy: 90, effectType: "status", effectName: "burn", effectChance: 25, levelRequirement: 5, description: "Ignites the target's central processing core" },
  { name: "Magma Surge", element: "fire", basePower: 10, accuracy: 85, effectType: "status", effectName: "burn", effectChance: 30, levelRequirement: 6, description: "A molten wave of liquid fire engulfs the target" },
  { name: "Plasma Torch", element: "fire", basePower: 11, accuracy: 85, effectType: "status", effectName: "burn", effectChance: 25, levelRequirement: 7, description: "A concentrated beam of super-heated plasma" },
  { name: "Solar Flare", element: "fire", basePower: 13, accuracy: 80, effectType: "status", effectName: "burn", effectChance: 35, levelRequirement: 9, description: "Channels the power of a miniature sun" },
  { name: "Supernova Burst", element: "fire", basePower: 15, accuracy: 75, effectType: "status", effectName: "burn", effectChance: 40, levelRequirement: 10, description: "Unleashes explosive stellar energy" },
  
  { name: "Hydro Jet", element: "water", basePower: 3, accuracy: 100, effectType: null, effectName: null, effectChance: 0, levelRequirement: 1, description: "A quick burst of pressurized water" },
  { name: "Aqua Pulse", element: "water", basePower: 4, accuracy: 100, effectType: null, effectName: null, effectChance: 0, levelRequirement: 1, description: "A rippling wave of aquatic energy" },
  { name: "Frost Byte", element: "water", basePower: 5, accuracy: 95, effectType: "status", effectName: "frozen", effectChance: 10, levelRequirement: 2, description: "Chilling data stream that may freeze" },
  { name: "Ice Shard", element: "water", basePower: 6, accuracy: 95, effectType: "status", effectName: "frozen", effectChance: 15, levelRequirement: 3, description: "Sharp crystalline ice projectiles" },
  { name: "Cryo Stream", element: "water", basePower: 7, accuracy: 90, effectType: "status", effectName: "frozen", effectChance: 20, levelRequirement: 4, description: "A continuous beam of freezing liquid" },
  { name: "Tidal Crash", element: "water", basePower: 8, accuracy: 90, effectType: null, effectName: null, effectChance: 0, levelRequirement: 5, description: "A powerful wave crashes into the target" },
  { name: "Blizzard Storm", element: "water", basePower: 10, accuracy: 85, effectType: "status", effectName: "frozen", effectChance: 25, levelRequirement: 6, description: "A howling storm of ice and snow" },
  { name: "Glacier Impact", element: "water", basePower: 11, accuracy: 85, effectType: "status", effectName: "frozen", effectChance: 30, levelRequirement: 7, description: "Summons a massive ice formation to crush foes" },
  { name: "Absolute Zero", element: "water", basePower: 13, accuracy: 80, effectType: "status", effectName: "frozen", effectChance: 35, levelRequirement: 9, description: "Drops temperature to theoretical minimum" },
  { name: "Tsunami Core", element: "water", basePower: 15, accuracy: 75, effectType: "status", effectName: "frozen", effectChance: 20, levelRequirement: 10, description: "An overwhelming deluge of frozen fury" },
  
  { name: "Vine Lash", element: "grass", basePower: 3, accuracy: 100, effectType: null, effectName: null, effectChance: 0, levelRequirement: 1, description: "Strikes with a quick vine whip" },
  { name: "Leaf Blade", element: "grass", basePower: 4, accuracy: 100, effectType: null, effectName: null, effectChance: 0, levelRequirement: 1, description: "A sharp leaf cuts through defenses" },
  { name: "Toxic Spore", element: "grass", basePower: 5, accuracy: 95, effectType: "status", effectName: "poison", effectChance: 25, levelRequirement: 2, description: "Releases poisonous spores into the air" },
  { name: "Nature Pulse", element: "grass", basePower: 6, accuracy: 95, effectType: null, effectName: null, effectChance: 0, levelRequirement: 3, description: "A wave of natural energy" },
  { name: "Sleep Pollen", element: "grass", basePower: 4, accuracy: 85, effectType: "status", effectName: "sleep", effectChance: 50, levelRequirement: 4, description: "Releases drowsy pollen that induces sleep" },
  { name: "Root Bind", element: "grass", basePower: 7, accuracy: 90, effectType: "status", effectName: "poison", effectChance: 20, levelRequirement: 5, description: "Entangles target with venomous roots" },
  { name: "Venom Strike", element: "grass", basePower: 9, accuracy: 90, effectType: "status", effectName: "poison", effectChance: 35, levelRequirement: 6, description: "A powerful attack laced with toxins" },
  { name: "Bio Drain", element: "grass", basePower: 10, accuracy: 85, effectType: "heal", effectName: null, effectChance: 100, levelRequirement: 7, description: "Drains life force from the target" },
  { name: "Hibernate Mist", element: "grass", basePower: 6, accuracy: 80, effectType: "status", effectName: "sleep", effectChance: 65, levelRequirement: 8, description: "A thick mist that induces deep slumber" },
  { name: "Gaia Force", element: "grass", basePower: 15, accuracy: 75, effectType: "status", effectName: "poison", effectChance: 30, levelRequirement: 10, description: "Channels the raw power of nature itself" },
  
  { name: "Gust", element: "wind", basePower: 3, accuracy: 100, effectType: null, effectName: null, effectChance: 0, levelRequirement: 1, description: "A quick gust of wind" },
  { name: "Air Cutter", element: "wind", basePower: 4, accuracy: 100, effectType: null, effectName: null, effectChance: 0, levelRequirement: 1, description: "Sharp blades of compressed air" },
  { name: "Wind Slash", element: "wind", basePower: 5, accuracy: 95, effectType: null, effectName: null, effectChance: 0, levelRequirement: 2, description: "A razor-sharp wind attack" },
  { name: "Cyclone Spin", element: "wind", basePower: 6, accuracy: 95, effectType: null, effectName: null, effectChance: 0, levelRequirement: 3, description: "Spins into a small cyclone" },
  { name: "Sonic Boom", element: "wind", basePower: 7, accuracy: 90, effectType: null, effectName: null, effectChance: 0, levelRequirement: 4, description: "Breaks the sound barrier with explosive force" },
  { name: "Aero Blade", element: "wind", basePower: 8, accuracy: 90, effectType: null, effectName: null, effectChance: 0, levelRequirement: 5, description: "A blade of pure condensed air" },
  { name: "Hurricane", element: "wind", basePower: 10, accuracy: 85, effectType: null, effectName: null, effectChance: 0, levelRequirement: 6, description: "Summons a devastating hurricane" },
  { name: "Tempest Fury", element: "wind", basePower: 11, accuracy: 85, effectType: null, effectName: null, effectChance: 0, levelRequirement: 7, description: "Unleashes the rage of a great storm" },
  { name: "Vortex Core", element: "wind", basePower: 13, accuracy: 80, effectType: null, effectName: null, effectChance: 0, levelRequirement: 9, description: "Creates a powerful vortex that pulls in all" },
  { name: "Typhoon Strike", element: "wind", basePower: 15, accuracy: 75, effectType: null, effectName: null, effectChance: 0, levelRequirement: 10, description: "The ultimate wind technique" },
  
  { name: "Static Shock", element: "electric", basePower: 3, accuracy: 100, effectType: "status", effectName: "paralysis", effectChance: 10, levelRequirement: 1, description: "A small static discharge" },
  { name: "Spark", element: "electric", basePower: 4, accuracy: 100, effectType: null, effectName: null, effectChance: 0, levelRequirement: 1, description: "Releases a quick electrical spark" },
  { name: "Thunder Jolt", element: "electric", basePower: 5, accuracy: 95, effectType: "status", effectName: "paralysis", effectChance: 15, levelRequirement: 2, description: "A jolt of electricity shocks the target" },
  { name: "Volt Surge", element: "electric", basePower: 6, accuracy: 95, effectType: "status", effectName: "paralysis", effectChance: 20, levelRequirement: 3, description: "A surge of electrical energy" },
  { name: "Circuit Break", element: "electric", basePower: 7, accuracy: 90, effectType: "status", effectName: "paralysis", effectChance: 25, levelRequirement: 4, description: "Overloads the target's neural circuits" },
  { name: "Lightning Bolt", element: "electric", basePower: 8, accuracy: 90, effectType: "status", effectName: "paralysis", effectChance: 20, levelRequirement: 5, description: "A powerful bolt of lightning" },
  { name: "Discharge", element: "electric", basePower: 10, accuracy: 85, effectType: "status", effectName: "paralysis", effectChance: 30, levelRequirement: 6, description: "Releases all stored electrical energy" },
  { name: "Thunder Wave", element: "electric", basePower: 5, accuracy: 90, effectType: "status", effectName: "paralysis", effectChance: 75, levelRequirement: 7, description: "A wave of electricity designed to paralyze" },
  { name: "Plasma Storm", element: "electric", basePower: 13, accuracy: 80, effectType: "status", effectName: "paralysis", effectChance: 35, levelRequirement: 9, description: "A storm of electrically charged plasma" },
  { name: "Gigavolt Havoc", element: "electric", basePower: 15, accuracy: 75, effectType: "status", effectName: "paralysis", effectChance: 40, levelRequirement: 10, description: "Devastating electrical devastation" },
  
  { name: "Rock Throw", element: "earth", basePower: 3, accuracy: 100, effectType: null, effectName: null, effectChance: 0, levelRequirement: 1, description: "Hurls a small rock at the target" },
  { name: "Sand Strike", element: "earth", basePower: 4, accuracy: 100, effectType: null, effectName: null, effectChance: 0, levelRequirement: 1, description: "Launches a stream of coarse sand" },
  { name: "Ground Pound", element: "earth", basePower: 5, accuracy: 95, effectType: null, effectName: null, effectChance: 0, levelRequirement: 2, description: "Slams the ground with tremendous force" },
  { name: "Stone Edge", element: "earth", basePower: 6, accuracy: 95, effectType: null, effectName: null, effectChance: 0, levelRequirement: 3, description: "Sharp stones slice through the air" },
  { name: "Tremor", element: "earth", basePower: 7, accuracy: 90, effectType: null, effectName: null, effectChance: 0, levelRequirement: 4, description: "Creates a localized earthquake" },
  { name: "Boulder Smash", element: "earth", basePower: 8, accuracy: 90, effectType: null, effectName: null, effectChance: 0, levelRequirement: 5, description: "Crushes the target with a massive boulder" },
  { name: "Seismic Slam", element: "earth", basePower: 10, accuracy: 85, effectType: null, effectName: null, effectChance: 0, levelRequirement: 6, description: "A devastating seismic attack" },
  { name: "Landslide", element: "earth", basePower: 11, accuracy: 85, effectType: null, effectName: null, effectChance: 0, levelRequirement: 7, description: "Triggers a massive landslide" },
  { name: "Earthquake", element: "earth", basePower: 13, accuracy: 80, effectType: null, effectName: null, effectChance: 0, levelRequirement: 9, description: "Shakes the very foundation of the battlefield" },
  { name: "Tectonic Fury", element: "earth", basePower: 15, accuracy: 75, effectType: null, effectName: null, effectChance: 0, levelRequirement: 10, description: "Channels the power of shifting tectonic plates" },
  
  { name: "Energy Ping", element: "plasma", basePower: 3, accuracy: 100, effectType: null, effectName: null, effectChance: 0, levelRequirement: 1, description: "A small pulse of raw energy" },
  { name: "Ion Burst", element: "plasma", basePower: 4, accuracy: 100, effectType: null, effectName: null, effectChance: 0, levelRequirement: 1, description: "Releases a burst of ionized particles" },
  { name: "Neural Strike", element: "plasma", basePower: 5, accuracy: 95, effectType: "status", effectName: "poison", effectChance: 15, levelRequirement: 2, description: "Disrupts neural pathways with toxic energy" },
  { name: "Plasma Shot", element: "plasma", basePower: 6, accuracy: 95, effectType: null, effectName: null, effectChance: 0, levelRequirement: 3, description: "Fires a concentrated plasma projectile" },
  { name: "Radiation Pulse", element: "plasma", basePower: 7, accuracy: 90, effectType: "status", effectName: "poison", effectChance: 25, levelRequirement: 4, description: "Emits harmful radiation waves" },
  { name: "Fusion Beam", element: "plasma", basePower: 8, accuracy: 90, effectType: null, effectName: null, effectChance: 0, levelRequirement: 5, description: "A beam of fused particle energy" },
  { name: "Toxic Blast", element: "plasma", basePower: 10, accuracy: 85, effectType: "status", effectName: "poison", effectChance: 35, levelRequirement: 6, description: "An explosion of toxic plasma" },
  { name: "Particle Wave", element: "plasma", basePower: 11, accuracy: 85, effectType: "status", effectName: "poison", effectChance: 25, levelRequirement: 7, description: "A wave of destabilized particles" },
  { name: "Neutron Bomb", element: "plasma", basePower: 13, accuracy: 80, effectType: "status", effectName: "poison", effectChance: 40, levelRequirement: 9, description: "Releases devastating neutron radiation" },
  { name: "Antimatter Surge", element: "plasma", basePower: 15, accuracy: 75, effectType: "status", effectName: "poison", effectChance: 45, levelRequirement: 10, description: "Unleashes the power of antimatter" },
  
  { name: "Dragon Scratch", element: "dragon", basePower: 3, accuracy: 100, effectType: null, effectName: null, effectChance: 0, levelRequirement: 1, description: "A quick scratch with dragon claws" },
  { name: "Draconic Pulse", element: "dragon", basePower: 4, accuracy: 100, effectType: null, effectName: null, effectChance: 0, levelRequirement: 1, description: "A pulse of ancient dragon energy" },
  { name: "Dragon Fang", element: "dragon", basePower: 5, accuracy: 95, effectType: null, effectName: null, effectChance: 0, levelRequirement: 2, description: "Bites with sharp dragon fangs" },
  { name: "Wyrm Breath", element: "dragon", basePower: 6, accuracy: 95, effectType: null, effectName: null, effectChance: 0, levelRequirement: 3, description: "Exhales mystical dragon breath" },
  { name: "Scale Shot", element: "dragon", basePower: 7, accuracy: 90, effectType: null, effectName: null, effectChance: 0, levelRequirement: 4, description: "Launches hardened dragon scales" },
  { name: "Dragon Claw", element: "dragon", basePower: 8, accuracy: 90, effectType: null, effectName: null, effectChance: 0, levelRequirement: 5, description: "Slashes with powerful dragon claws" },
  { name: "Dragon Rage", element: "dragon", basePower: 10, accuracy: 85, effectType: null, effectName: null, effectChance: 0, levelRequirement: 6, description: "Channels the fury of dragons" },
  { name: "Ancient Power", element: "dragon", basePower: 11, accuracy: 85, effectType: null, effectName: null, effectChance: 0, levelRequirement: 7, description: "Draws upon ancient draconic power" },
  { name: "Dragon Force", element: "dragon", basePower: 13, accuracy: 80, effectType: null, effectName: null, effectChance: 0, levelRequirement: 9, description: "The raw power of an ancient dragon" },
  { name: "Oblivion Wing", element: "dragon", basePower: 15, accuracy: 75, effectType: "heal", effectName: null, effectChance: 100, levelRequirement: 10, description: "A devastating attack that absorbs life force" },
];

export function getMoveByName(name: string): MoveData | undefined {
  return MOVES_DATA.find(m => m.name.toLowerCase() === name.toLowerCase());
}

export function getTypeEffectiveness(attackerElement: ElementType, defenderElement: ElementType): number {
  return TYPE_EFFECTIVENESS[attackerElement]?.[defenderElement] ?? 1;
}

export function calculateMoveDamage(
  basePower: number,
  attackerAttack: number,
  defenderDefense: number,
  attackerElement: ElementType,
  defenderElement: ElementType,
  attackerLevel: number,
  attackModifier: number = 1.0
): { damage: number; effectiveness: number; isCritical: boolean } {
  const effectiveness = getTypeEffectiveness(attackerElement, defenderElement);
  
  const criticalChance = 0.0625;
  const isCritical = Math.random() < criticalChance;
  const criticalMultiplier = isCritical ? 1.5 : 1;
  
  const levelModifier = 1 + (attackerLevel - 1) * 0.02;
  
  const modifiedAttack = attackerAttack * attackModifier;
  
  const baseDamage = Math.max(1, 
    (basePower + modifiedAttack * 0.5 - defenderDefense * 0.3) * levelModifier
  );
  
  const damage = Math.floor(baseDamage * effectiveness * criticalMultiplier);
  
  return {
    damage: Math.max(1, damage),
    effectiveness,
    isCritical
  };
}

export function checkAccuracy(accuracy: number): boolean {
  return Math.random() * 100 < accuracy;
}

export function canAct(status: StatusState): { canAct: boolean; message: string } {
  if (status.effect === 'none') {
    return { canAct: true, message: '' };
  }
  
  const config = STATUS_EFFECTS[status.effect as StatusEffectType];
  if (!config) {
    return { canAct: true, message: '' };
  }
  
  if (status.effect === 'frozen') {
    if (Math.random() < (config.thawChance || 0)) {
      return { canAct: true, message: 'thawed out and can move!' };
    }
    return { canAct: false, message: 'is frozen solid!' };
  }
  
  if (status.effect === 'sleep') {
    if (status.turnsRemaining <= 0) {
      return { canAct: true, message: 'woke up!' };
    }
    return { canAct: false, message: 'is fast asleep!' };
  }
  
  if (status.effect === 'paralysis') {
    if (Math.random() < config.skipChance) {
      return { canAct: false, message: 'is paralyzed and cannot move!' };
    }
    return { canAct: true, message: '' };
  }
  
  return { canAct: true, message: '' };
}

export function applyStatusEffect(
  currentStatus: StatusState,
  effectName: StatusEffectType | null,
  effectChance: number
): { newStatus: StatusState; applied: boolean; message: string } {
  if (!effectName || currentStatus.effect !== 'none') {
    return { newStatus: currentStatus, applied: false, message: '' };
  }
  
  if (Math.random() * 100 >= effectChance) {
    return { newStatus: currentStatus, applied: false, message: '' };
  }
  
  const config = STATUS_EFFECTS[effectName];
  let turnsRemaining = 0;
  
  if (effectName === 'sleep') {
    const minTurns = config.minTurns || 2;
    const maxTurns = config.maxTurns || 4;
    turnsRemaining = Math.floor(Math.random() * (maxTurns - minTurns + 1)) + minTurns;
  } else if (effectName === 'frozen') {
    turnsRemaining = 999;
  } else {
    turnsRemaining = 999;
  }
  
  return {
    newStatus: { effect: effectName, turnsRemaining },
    applied: true,
    message: `was afflicted with ${config.name}!`
  };
}

export function processStatusDamage(
  status: StatusState,
  maxHp: number
): { damage: number; message: string } {
  if (status.effect === 'none') {
    return { damage: 0, message: '' };
  }
  
  const config = STATUS_EFFECTS[status.effect as StatusEffectType];
  if (!config || config.damagePerTurn === 0) {
    return { damage: 0, message: '' };
  }
  
  const damage = Math.floor(maxHp * config.damagePerTurn);
  
  let message = '';
  if (status.effect === 'burn') {
    message = `is hurt by its burn! (${damage} damage)`;
  } else if (status.effect === 'poison') {
    message = `is hurt by poison! (${damage} damage)`;
  }
  
  return { damage, message };
}

export function updateStatusTurns(status: StatusState): StatusState {
  if (status.effect === 'none') {
    return status;
  }
  
  const newTurns = status.turnsRemaining - 1;
  
  if (status.effect === 'sleep' && newTurns <= 0) {
    return { effect: 'none', turnsRemaining: 0 };
  }
  
  return { ...status, turnsRemaining: newTurns };
}

export function wakeOnHit(status: StatusState): StatusState {
  if (status.effect === 'sleep') {
    return { effect: 'none', turnsRemaining: 0 };
  }
  return status;
}

export function thawOnFireHit(status: StatusState, moveElement: ElementType): StatusState {
  if (status.effect === 'frozen' && moveElement === 'fire') {
    return { effect: 'none', turnsRemaining: 0 };
  }
  return status;
}

export function getEffectivenessLabel(effectiveness: number): { label: string; color: string } {
  if (effectiveness >= 2) {
    return { label: 'Super Effective!', color: '#22c55e' };
  } else if (effectiveness > 1) {
    return { label: 'Effective!', color: '#84cc16' };
  } else if (effectiveness < 1 && effectiveness > 0) {
    return { label: 'Not Very Effective...', color: '#f97316' };
  } else if (effectiveness === 0) {
    return { label: 'No Effect!', color: '#6b7280' };
  }
  return { label: '', color: '' };
}

export function getStatusIcon(effect: StatusEffect): string {
  if (effect === 'none') return '';
  return STATUS_EFFECTS[effect as StatusEffectType]?.icon || '';
}

export function getStatusColor(effect: StatusEffect): string {
  if (effect === 'none') return '';
  return STATUS_EFFECTS[effect as StatusEffectType]?.color || '';
}

export function getMovesForElementAndLevel(element: ElementType, level: number): string[] {
  const availableMoves = MOVES_DATA
    .filter(m => m.element === element && m.levelRequirement <= level)
    .sort((a, b) => b.basePower - a.basePower);
  
  return availableMoves
    .slice(0, 4)
    .map(m => m.name);
}

export function getBasicMovesForElement(element: ElementType): string[] {
  return MOVES_DATA
    .filter(m => m.element === element && m.levelRequirement <= 2)
    .map(m => m.name);
}

export function getStarterMoves(): string[] {
  return STARTER_MOVES.map(m => m.name);
}

export function getRivalStarterMoves(element: ElementType): string[] {
  const elementMove = MOVES_DATA
    .filter(m => m.element === element && m.levelRequirement === 1)
    .sort((a, b) => a.basePower - b.basePower)
    .slice(0, 1)
    .map(m => m.name);
  
  const weakMoves = STARTER_MOVES
    .sort(() => Math.random() - 0.5)
    .slice(0, 3)
    .map(m => m.name);
  
  return [...elementMove, ...weakMoves].slice(0, 4);
}

export function getMovePower(moveName: string): number {
  const move = getMoveByName(moveName);
  return move?.basePower ?? 0;
}

export function updateMovesForLevel(element: ElementType, currentMoves: string[], level: number): { moves: string[]; learnedMoves: string[] } {
  const availableMoves = MOVES_DATA
    .filter(m => m.element === element && m.levelRequirement <= level)
    .sort((a, b) => b.basePower - a.basePower);
  
  const availableMoveNames = availableMoves.map(m => m.name);
  const currentMoveSet = new Set(currentMoves);
  
  const newMoves = availableMoveNames.filter(m => !currentMoveSet.has(m));
  const learnedMoves: string[] = [];
  
  let updatedMoves = [...currentMoves];
  
  for (const newMove of newMoves) {
    if (updatedMoves.length < 4) {
      updatedMoves.push(newMove);
      learnedMoves.push(newMove);
    } else {
      const movePowers = updatedMoves.map(m => getMovePower(m));
      const minPower = Math.min(...movePowers);
      const newMovePower = getMovePower(newMove);
      
      if (newMovePower > minPower) {
        const minIndex = movePowers.indexOf(minPower);
        const replacedMove = updatedMoves[minIndex];
        updatedMoves[minIndex] = newMove;
        learnedMoves.push(newMove);
      }
    }
  }
  
  return { moves: updatedMoves.slice(0, 4), learnedMoves };
}
