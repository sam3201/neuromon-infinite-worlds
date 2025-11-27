import { ElementType, RarityType } from './types';

export interface Species {
  id: string;
  name: string;
  element: ElementType;
  rarity: RarityType;
  baseStats: { hp: number; attack: number; defense: number };
  description: string;
  spriteHue: number;
  evolutionLevel?: number;
  evolvesTo?: string;
}

export const LEGENDARY_DRAGON_SPECIES: Species[] = [
  {
    id: 'ignitron',
    name: 'Ignitron',
    element: 'dragon',
    rarity: 'legendary',
    baseStats: { hp: 120, attack: 35, defense: 25 },
    description: 'The Sky Dragon of Flames. Its body burns with eternal fire.',
    spriteHue: 0,
  },
  {
    id: 'tsunamis',
    name: 'Tsunamis',
    element: 'dragon',
    rarity: 'legendary',
    baseStats: { hp: 130, attack: 28, defense: 32 },
    description: 'The Sky Dragon of Tides. Commands the oceans.',
    spriteHue: 200,
  },
  {
    id: 'verdantis',
    name: 'Verdantis',
    element: 'dragon',
    rarity: 'legendary',
    baseStats: { hp: 125, attack: 30, defense: 28 },
    description: 'The Sky Dragon of Growth. All life flourishes in its presence.',
    spriteHue: 120,
  },
  {
    id: 'zephyrus',
    name: 'Zephyrus',
    element: 'dragon',
    rarity: 'legendary',
    baseStats: { hp: 100, attack: 38, defense: 22 },
    description: 'The Sky Dragon of Storms. Moves faster than wind itself.',
    spriteHue: 180,
  },
  {
    id: 'voltarix',
    name: 'Voltarix',
    element: 'dragon',
    rarity: 'legendary',
    baseStats: { hp: 110, attack: 40, defense: 20 },
    description: 'The Sky Dragon of Thunder. Lightning courses through its veins.',
    spriteHue: 60,
  },
  {
    id: 'terrakron',
    name: 'Terrakron',
    element: 'dragon',
    rarity: 'legendary',
    baseStats: { hp: 140, attack: 25, defense: 40 },
    description: 'The Sky Dragon of Mountains. Its scales are made of ancient stone.',
    spriteHue: 30,
  },
  {
    id: 'cosmicon',
    name: 'Cosmicon',
    element: 'dragon',
    rarity: 'legendary',
    baseStats: { hp: 115, attack: 42, defense: 23 },
    description: 'The Sky Dragon of the Void. Born from cosmic energy.',
    spriteHue: 280,
  },
  {
    id: 'primordius',
    name: 'Primordius',
    element: 'dragon',
    rarity: 'legendary',
    baseStats: { hp: 150, attack: 45, defense: 35 },
    description: 'The First Dragon. Creator of all dragon-kind.',
    spriteHue: 300,
  },
];

export const FIRE_SPECIES: Species[] = [
  { id: 'emberwolf', name: 'Emberwolf', element: 'fire', rarity: 'common', baseStats: { hp: 38, attack: 14, defense: 6 }, description: 'A wolf with flames for fur.', spriteHue: 0, evolutionLevel: 16, evolvesTo: 'blazewolf' },
  { id: 'blazewolf', name: 'Blazewolf', element: 'fire', rarity: 'uncommon', baseStats: { hp: 55, attack: 20, defense: 10 }, description: 'The evolved form radiates intense heat.', spriteHue: 10 },
  { id: 'cinderkit', name: 'Cinderkit', element: 'fire', rarity: 'common', baseStats: { hp: 35, attack: 12, defense: 8 }, description: 'A small cat that leaves ash footprints.', spriteHue: 15 },
  { id: 'phoenixling', name: 'Phoenixling', element: 'fire', rarity: 'rare', baseStats: { hp: 50, attack: 22, defense: 12 }, description: 'A baby phoenix that regenerates from flames.', spriteHue: 350 },
  { id: 'magmacore', name: 'Magmacore', element: 'fire', rarity: 'uncommon', baseStats: { hp: 60, attack: 16, defense: 14 }, description: 'Its body is made of living lava.', spriteHue: 20 },
  { id: 'flamedrake', name: 'Flamedrake', element: 'fire', rarity: 'rare', baseStats: { hp: 65, attack: 24, defense: 11 }, description: 'A small fire-breathing dragon.', spriteHue: 5 },
  { id: 'pyroclaw', name: 'Pyroclaw', element: 'fire', rarity: 'common', baseStats: { hp: 42, attack: 15, defense: 7 }, description: 'Claws that burn through steel.', spriteHue: 8 },
  { id: 'infernape', name: 'Infernape', element: 'fire', rarity: 'rare', baseStats: { hp: 58, attack: 26, defense: 10 }, description: 'A primate wreathed in sacred flames.', spriteHue: 12 },
  { id: 'volcanix', name: 'Volcanix', element: 'fire', rarity: 'legendary', baseStats: { hp: 85, attack: 28, defense: 18 }, description: 'Born from volcanic eruptions.', spriteHue: 355 },
  { id: 'solarflare', name: 'Solarflare', element: 'fire', rarity: 'legendary', baseStats: { hp: 90, attack: 30, defense: 15 }, description: 'Contains a piece of the sun.', spriteHue: 40 },
  { id: 'charburn', name: 'Charburn', element: 'fire', rarity: 'common', baseStats: { hp: 40, attack: 13, defense: 9 }, description: 'A smoldering coal creature.', spriteHue: 25 },
  { id: 'ignisaur', name: 'Ignisaur', element: 'fire', rarity: 'uncommon', baseStats: { hp: 52, attack: 18, defense: 12 }, description: 'A dinosaur from the age of volcanoes.', spriteHue: 18 },
];

export const WATER_SPECIES: Species[] = [
  { id: 'aquafin', name: 'Aquafin', element: 'water', rarity: 'common', baseStats: { hp: 42, attack: 10, defense: 12 }, description: 'A graceful fish that controls currents.', spriteHue: 200, evolutionLevel: 18, evolvesTo: 'tidalfin' },
  { id: 'tidalfin', name: 'Tidalfin', element: 'water', rarity: 'uncommon', baseStats: { hp: 58, attack: 16, defense: 18 }, description: 'Commands powerful tidal waves.', spriteHue: 210 },
  { id: 'bubbleshell', name: 'Bubbleshell', element: 'water', rarity: 'common', baseStats: { hp: 45, attack: 8, defense: 14 }, description: 'A turtle protected by water bubbles.', spriteHue: 190 },
  { id: 'seadrake', name: 'Seadrake', element: 'water', rarity: 'rare', baseStats: { hp: 65, attack: 20, defense: 14 }, description: 'A dragon born from ocean depths.', spriteHue: 220 },
  { id: 'coralheart', name: 'Coralheart', element: 'water', rarity: 'uncommon', baseStats: { hp: 50, attack: 14, defense: 16 }, description: 'Its heart is a living coral reef.', spriteHue: 185 },
  { id: 'deepdiver', name: 'Deepdiver', element: 'water', rarity: 'rare', baseStats: { hp: 70, attack: 22, defense: 12 }, description: 'Lives in the deepest trenches.', spriteHue: 240 },
  { id: 'mistral', name: 'Mistral', element: 'water', rarity: 'common', baseStats: { hp: 38, attack: 11, defense: 10 }, description: 'Creates fog and mist.', spriteHue: 195 },
  { id: 'glaceon', name: 'Frostide', element: 'water', rarity: 'rare', baseStats: { hp: 55, attack: 18, defense: 15 }, description: 'Turns water to ice at will.', spriteHue: 180 },
  { id: 'leviathan', name: 'Leviathan', element: 'water', rarity: 'legendary', baseStats: { hp: 95, attack: 25, defense: 22 }, description: 'The ancient sea monster.', spriteHue: 230 },
  { id: 'tsunamiking', name: 'Tsunamiking', element: 'water', rarity: 'legendary', baseStats: { hp: 88, attack: 28, defense: 20 }, description: 'Ruler of all ocean waves.', spriteHue: 215 },
  { id: 'streamwing', name: 'Streamwing', element: 'water', rarity: 'common', baseStats: { hp: 40, attack: 12, defense: 11 }, description: 'A bird that swims underwater.', spriteHue: 205 },
  { id: 'hydrolix', name: 'Hydrolix', element: 'water', rarity: 'uncommon', baseStats: { hp: 48, attack: 15, defense: 13 }, description: 'Made entirely of liquid.', spriteHue: 198 },
];

export const GRASS_SPECIES: Species[] = [
  { id: 'leafpup', name: 'Leafpup', element: 'grass', rarity: 'common', baseStats: { hp: 40, attack: 11, defense: 10 }, description: 'A puppy covered in leaves.', spriteHue: 120, evolutionLevel: 15, evolvesTo: 'forestwolf' },
  { id: 'forestwolf', name: 'Forestwolf', element: 'grass', rarity: 'uncommon', baseStats: { hp: 56, attack: 17, defense: 14 }, description: 'Guardian of ancient forests.', spriteHue: 130 },
  { id: 'seedling', name: 'Seedling', element: 'grass', rarity: 'common', baseStats: { hp: 35, attack: 9, defense: 12 }, description: 'A tiny sprout with big dreams.', spriteHue: 100 },
  { id: 'thornback', name: 'Thornback', element: 'grass', rarity: 'uncommon', baseStats: { hp: 48, attack: 14, defense: 16 }, description: 'Covered in protective thorns.', spriteHue: 140 },
  { id: 'vinelash', name: 'Vinelash', element: 'grass', rarity: 'rare', baseStats: { hp: 60, attack: 22, defense: 12 }, description: 'Whips with razor-sharp vines.', spriteHue: 110 },
  { id: 'bloomtail', name: 'Bloomtail', element: 'grass', rarity: 'common', baseStats: { hp: 38, attack: 10, defense: 11 }, description: 'Its tail blooms with flowers.', spriteHue: 115 },
  { id: 'mossback', name: 'Mossback', element: 'grass', rarity: 'uncommon', baseStats: { hp: 55, attack: 13, defense: 18 }, description: 'Covered in ancient moss.', spriteHue: 145 },
  { id: 'treant', name: 'Treant', element: 'grass', rarity: 'rare', baseStats: { hp: 75, attack: 18, defense: 20 }, description: 'A walking tree spirit.', spriteHue: 135 },
  { id: 'floralord', name: 'Floralord', element: 'grass', rarity: 'legendary', baseStats: { hp: 85, attack: 24, defense: 22 }, description: 'Emperor of all plant life.', spriteHue: 90 },
  { id: 'worldtree', name: 'Worldtree', element: 'grass', rarity: 'legendary', baseStats: { hp: 100, attack: 20, defense: 28 }, description: 'Contains an entire ecosystem.', spriteHue: 125 },
  { id: 'fernfox', name: 'Fernfox', element: 'grass', rarity: 'common', baseStats: { hp: 36, attack: 13, defense: 8 }, description: 'A fox that hides in ferns.', spriteHue: 105 },
  { id: 'bamboodle', name: 'Bamboodle', element: 'grass', rarity: 'uncommon', baseStats: { hp: 50, attack: 16, defense: 13 }, description: 'Made of living bamboo.', spriteHue: 95 },
];

export const WIND_SPECIES: Species[] = [
  { id: 'zephyrkit', name: 'Zephyrkit', element: 'wind', rarity: 'common', baseStats: { hp: 32, attack: 14, defense: 6 }, description: 'A kitten made of gentle breezes.', spriteHue: 170, evolutionLevel: 14, evolvesTo: 'stormcat' },
  { id: 'stormcat', name: 'Stormcat', element: 'wind', rarity: 'uncommon', baseStats: { hp: 48, attack: 20, defense: 10 }, description: 'Brings storms wherever it goes.', spriteHue: 175 },
  { id: 'breezewing', name: 'Breezewing', element: 'wind', rarity: 'common', baseStats: { hp: 30, attack: 12, defense: 7 }, description: 'A bird of the wind.', spriteHue: 160 },
  { id: 'cyclonix', name: 'Cyclonix', element: 'wind', rarity: 'rare', baseStats: { hp: 55, attack: 24, defense: 8 }, description: 'A living cyclone.', spriteHue: 165 },
  { id: 'gustwing', name: 'Gustwing', element: 'wind', rarity: 'uncommon', baseStats: { hp: 45, attack: 18, defense: 9 }, description: 'Creates powerful gusts.', spriteHue: 180 },
  { id: 'cloudhopper', name: 'Cloudhopper', element: 'wind', rarity: 'common', baseStats: { hp: 35, attack: 11, defense: 10 }, description: 'Jumps between clouds.', spriteHue: 185 },
  { id: 'tornadeon', name: 'Tornadeon', element: 'wind', rarity: 'rare', baseStats: { hp: 60, attack: 26, defense: 10 }, description: 'Its body is a permanent tornado.', spriteHue: 155 },
  { id: 'mistwalker', name: 'Mistwalker', element: 'wind', rarity: 'uncommon', baseStats: { hp: 42, attack: 16, defense: 12 }, description: 'Travels through mist unseen.', spriteHue: 188 },
  { id: 'tempestlord', name: 'Tempestlord', element: 'wind', rarity: 'legendary', baseStats: { hp: 78, attack: 32, defense: 14 }, description: 'Master of all storms.', spriteHue: 150 },
  { id: 'skyfather', name: 'Skyfather', element: 'wind', rarity: 'legendary', baseStats: { hp: 82, attack: 30, defense: 18 }, description: 'Rules the skies themselves.', spriteHue: 162 },
  { id: 'galebird', name: 'Galebird', element: 'wind', rarity: 'common', baseStats: { hp: 28, attack: 15, defense: 5 }, description: 'Flies faster than sound.', spriteHue: 172 },
  { id: 'aerosnake', name: 'Aerosnake', element: 'wind', rarity: 'uncommon', baseStats: { hp: 40, attack: 19, defense: 8 }, description: 'A serpent of the sky.', spriteHue: 178 },
];

export const ELECTRIC_SPECIES: Species[] = [
  { id: 'sparkpup', name: 'Sparkpup', element: 'electric', rarity: 'common', baseStats: { hp: 35, attack: 15, defense: 7 }, description: 'A puppy crackling with electricity.', spriteHue: 55, evolutionLevel: 16, evolvesTo: 'thunderdog' },
  { id: 'thunderdog', name: 'Thunderdog', element: 'electric', rarity: 'uncommon', baseStats: { hp: 52, attack: 22, defense: 11 }, description: 'Runs on lightning bolts.', spriteHue: 60 },
  { id: 'voltmouse', name: 'Voltmouse', element: 'electric', rarity: 'common', baseStats: { hp: 28, attack: 14, defense: 6 }, description: 'Stores static in its cheeks.', spriteHue: 50 },
  { id: 'staticat', name: 'Staticat', element: 'electric', rarity: 'uncommon', baseStats: { hp: 42, attack: 18, defense: 10 }, description: 'Its fur is always standing up.', spriteHue: 65 },
  { id: 'lightningeel', name: 'Lightningeel', element: 'electric', rarity: 'rare', baseStats: { hp: 58, attack: 25, defense: 12 }, description: 'An eel that produces megawatts.', spriteHue: 48 },
  { id: 'shockbird', name: 'Shockbird', element: 'electric', rarity: 'common', baseStats: { hp: 32, attack: 16, defense: 5 }, description: 'A bird attracted to storms.', spriteHue: 52 },
  { id: 'thunderbeast', name: 'Thunderbeast', element: 'electric', rarity: 'rare', baseStats: { hp: 68, attack: 24, defense: 14 }, description: 'A beast of pure thunder.', spriteHue: 58 },
  { id: 'plasmarat', name: 'Plasmarat', element: 'electric', rarity: 'uncommon', baseStats: { hp: 38, attack: 20, defense: 8 }, description: 'Gnaws through power lines.', spriteHue: 45 },
  { id: 'stormking', name: 'Stormking', element: 'electric', rarity: 'legendary', baseStats: { hp: 80, attack: 35, defense: 15 }, description: 'Commands all electrical storms.', spriteHue: 62 },
  { id: 'thundergod', name: 'Thundergod', element: 'electric', rarity: 'legendary', baseStats: { hp: 85, attack: 38, defense: 12 }, description: 'Divine being of lightning.', spriteHue: 70 },
  { id: 'zapfrog', name: 'Zapfrog', element: 'electric', rarity: 'common', baseStats: { hp: 30, attack: 13, defense: 9 }, description: 'Jumps using electric propulsion.', spriteHue: 42 },
  { id: 'circuitworm', name: 'Circuitworm', element: 'electric', rarity: 'uncommon', baseStats: { hp: 44, attack: 17, defense: 11 }, description: 'Lives inside electronics.', spriteHue: 68 },
];

export const EARTH_SPECIES: Species[] = [
  { id: 'mudpup', name: 'Mudpup', element: 'earth', rarity: 'common', baseStats: { hp: 45, attack: 10, defense: 14 }, description: 'A puppy made of mud.', spriteHue: 30, evolutionLevel: 17, evolvesTo: 'clayhound' },
  { id: 'clayhound', name: 'Clayhound', element: 'earth', rarity: 'uncommon', baseStats: { hp: 62, attack: 16, defense: 20 }, description: 'Hardened into living clay.', spriteHue: 35 },
  { id: 'pebblet', name: 'Pebblet', element: 'earth', rarity: 'common', baseStats: { hp: 40, attack: 8, defense: 16 }, description: 'A small living rock.', spriteHue: 25 },
  { id: 'boulderback', name: 'Boulderback', element: 'earth', rarity: 'rare', baseStats: { hp: 80, attack: 18, defense: 24 }, description: 'A giant boulder with legs.', spriteHue: 40 },
  { id: 'sandsnake', name: 'Sandsnake', element: 'earth', rarity: 'uncommon', baseStats: { hp: 48, attack: 15, defense: 14 }, description: 'Swims through sand.', spriteHue: 45 },
  { id: 'crystalcrab', name: 'Crystalcrab', element: 'earth', rarity: 'rare', baseStats: { hp: 55, attack: 20, defense: 22 }, description: 'Shell made of gemstones.', spriteHue: 320 },
  { id: 'geomole', name: 'Geomole', element: 'earth', rarity: 'common', baseStats: { hp: 42, attack: 12, defense: 13 }, description: 'Burrows through solid rock.', spriteHue: 28 },
  { id: 'irongolem', name: 'Irongolem', element: 'earth', rarity: 'rare', baseStats: { hp: 90, attack: 22, defense: 28 }, description: 'Forged from ancient metal.', spriteHue: 10 },
  { id: 'earthtitan', name: 'Earthtitan', element: 'earth', rarity: 'legendary', baseStats: { hp: 110, attack: 24, defense: 32 }, description: 'A titan of living stone.', spriteHue: 32 },
  { id: 'mountainlord', name: 'Mountainlord', element: 'earth', rarity: 'legendary', baseStats: { hp: 105, attack: 28, defense: 30 }, description: 'Is actually a mountain.', spriteHue: 22 },
  { id: 'diglett', name: 'Terraworm', element: 'earth', rarity: 'common', baseStats: { hp: 35, attack: 11, defense: 12 }, description: 'Lives underground.', spriteHue: 38 },
  { id: 'stalagmite', name: 'Stalagmite', element: 'earth', rarity: 'uncommon', baseStats: { hp: 52, attack: 14, defense: 18 }, description: 'Grows from cave floors.', spriteHue: 15 },
];

export const PLASMA_SPECIES: Species[] = [
  { id: 'sparklet', name: 'Sparklet', element: 'plasma', rarity: 'common', baseStats: { hp: 30, attack: 16, defense: 5 }, description: 'A tiny plasma wisp.', spriteHue: 280, evolutionLevel: 18, evolvesTo: 'plasmacore' },
  { id: 'plasmacore', name: 'Plasmacore', element: 'plasma', rarity: 'uncommon', baseStats: { hp: 48, attack: 24, defense: 9 }, description: 'Pure concentrated plasma.', spriteHue: 285 },
  { id: 'voidcat', name: 'Voidcat', element: 'plasma', rarity: 'rare', baseStats: { hp: 52, attack: 28, defense: 10 }, description: 'A cat from the void.', spriteHue: 290 },
  { id: 'cosmicpup', name: 'Cosmicpup', element: 'plasma', rarity: 'common', baseStats: { hp: 35, attack: 14, defense: 8 }, description: 'Born from cosmic rays.', spriteHue: 275 },
  { id: 'nebulafish', name: 'Nebulafish', element: 'plasma', rarity: 'uncommon', baseStats: { hp: 42, attack: 20, defense: 11 }, description: 'Swims through nebulas.', spriteHue: 310 },
  { id: 'stardust', name: 'Stardust', element: 'plasma', rarity: 'common', baseStats: { hp: 28, attack: 18, defense: 4 }, description: 'Made of literal stardust.', spriteHue: 300 },
  { id: 'blackhole', name: 'Singularity', element: 'plasma', rarity: 'legendary', baseStats: { hp: 75, attack: 40, defense: 8 }, description: 'Contains a tiny black hole.', spriteHue: 270 },
  { id: 'quasar', name: 'Quasar', element: 'plasma', rarity: 'legendary', baseStats: { hp: 70, attack: 42, defense: 10 }, description: 'Emits quasar-level energy.', spriteHue: 305 },
  { id: 'darkmatter', name: 'Darkmatter', element: 'plasma', rarity: 'rare', baseStats: { hp: 55, attack: 30, defense: 12 }, description: 'Exists in dark matter.', spriteHue: 265 },
  { id: 'cosmobat', name: 'Cosmobat', element: 'plasma', rarity: 'uncommon', baseStats: { hp: 38, attack: 22, defense: 7 }, description: 'Flies through space.', spriteHue: 295 },
  { id: 'voidworm', name: 'Voidworm', element: 'plasma', rarity: 'common', baseStats: { hp: 32, attack: 15, defense: 6 }, description: 'Tunnels through dimensions.', spriteHue: 260 },
  { id: 'galaxian', name: 'Galaxian', element: 'plasma', rarity: 'rare', baseStats: { hp: 60, attack: 26, defense: 14 }, description: 'Contains a small galaxy.', spriteHue: 315 },
];

export const DRAGON_SPECIES: Species[] = [
  { id: 'drakeling', name: 'Drakeling', element: 'dragon', rarity: 'rare', baseStats: { hp: 55, attack: 20, defense: 15 }, description: 'A baby dragon finding its way.', spriteHue: 280, evolutionLevel: 30, evolvesTo: 'dragonlord' },
  { id: 'dragonlord', name: 'Dragonlord', element: 'dragon', rarity: 'legendary', baseStats: { hp: 95, attack: 35, defense: 25 }, description: 'A fully matured dragon.', spriteHue: 290 },
  { id: 'wyrmling', name: 'Wyrmling', element: 'dragon', rarity: 'rare', baseStats: { hp: 50, attack: 22, defense: 12 }, description: 'A serpentine dragon.', spriteHue: 270 },
  { id: 'wyvern', name: 'Wyvern', element: 'dragon', rarity: 'rare', baseStats: { hp: 60, attack: 25, defense: 14 }, description: 'A two-legged dragon.', spriteHue: 285 },
  { id: 'hydrahead', name: 'Hydrahead', element: 'dragon', rarity: 'legendary', baseStats: { hp: 100, attack: 30, defense: 28 }, description: 'One head of the legendary hydra.', spriteHue: 275 },
  { id: 'ancientwyrm', name: 'Ancientwyrm', element: 'dragon', rarity: 'legendary', baseStats: { hp: 110, attack: 38, defense: 30 }, description: 'An ancient dragon of legend.', spriteHue: 295 },
  { id: 'scaleling', name: 'Scaleling', element: 'dragon', rarity: 'uncommon', baseStats: { hp: 45, attack: 18, defense: 14 }, description: 'Covered in iridescent scales.', spriteHue: 265 },
  { id: 'dragonspawn', name: 'Dragonspawn', element: 'dragon', rarity: 'uncommon', baseStats: { hp: 48, attack: 16, defense: 16 }, description: 'Born from dragon eggs.', spriteHue: 300 },
];

export const ALL_SPECIES: Species[] = [
  ...LEGENDARY_DRAGON_SPECIES,
  ...FIRE_SPECIES,
  ...WATER_SPECIES,
  ...GRASS_SPECIES,
  ...WIND_SPECIES,
  ...ELECTRIC_SPECIES,
  ...EARTH_SPECIES,
  ...PLASMA_SPECIES,
  ...DRAGON_SPECIES,
];

export function getSpeciesByElement(element: ElementType): Species[] {
  return ALL_SPECIES.filter(s => s.element === element);
}

export function getSpeciesByRarity(rarity: RarityType): Species[] {
  return ALL_SPECIES.filter(s => s.rarity === rarity);
}

export function getRandomSpecies(element?: ElementType, rarity?: RarityType): Species {
  let filtered = ALL_SPECIES;
  if (element) filtered = filtered.filter(s => s.element === element);
  if (rarity) filtered = filtered.filter(s => s.rarity === rarity);
  return filtered[Math.floor(Math.random() * filtered.length)] || ALL_SPECIES[0];
}

export function getLegendaryDragons(): Species[] {
  return LEGENDARY_DRAGON_SPECIES;
}
