import ignitronSprite from '@assets/generated_images/ignitron_fire_dragon_sprite.png';
import tsunamisSprite from '@assets/generated_images/tsunamis_water_dragon_sprite.png';
import verdantisSprite from '@assets/generated_images/verdantis_grass_dragon_sprite.png';
import zephyrusSprite from '@assets/generated_images/zephyrus_wind_dragon_sprite.png';
import voltarixSprite from '@assets/generated_images/voltarix_electric_dragon_sprite.png';
import terrakronSprite from '@assets/generated_images/terrakron_earth_dragon_sprite.png';
import cosmiconSprite from '@assets/generated_images/cosmicon_plasma_dragon_sprite.png';
import primordiusSprite from '@assets/generated_images/primordius_ultimate_dragon_sprite.png';
import emberwolfSprite from '@assets/generated_images/emberwolf_fire_wolf_sprite.png';
import aquafinSprite from '@assets/generated_images/aquafin_water_fish_sprite.png';
import leafpupSprite from '@assets/generated_images/leafpup_grass_puppy_sprite.png';
import sparkpupSprite from '@assets/generated_images/sparkpup_electric_puppy_sprite.png';
import zephyrkitSprite from '@assets/generated_images/zephyrkit_wind_kitten_sprite.png';
import mudpupSprite from '@assets/generated_images/mudpup_earth_puppy_sprite.png';

export const LEGENDARY_DRAGON_SPRITES: Record<string, string> = {
  ignitron: ignitronSprite,
  tsunamis: tsunamisSprite,
  verdantis: verdantisSprite,
  zephyrus: zephyrusSprite,
  voltarix: voltarixSprite,
  terrakron: terrakronSprite,
  cosmicon: cosmiconSprite,
  primordius: primordiusSprite,
};

export const SPECIES_SPRITES: Record<string, string> = {
  ignitron: ignitronSprite,
  tsunamis: tsunamisSprite,
  verdantis: verdantisSprite,
  zephyrus: zephyrusSprite,
  voltarix: voltarixSprite,
  terrakron: terrakronSprite,
  cosmicon: cosmiconSprite,
  primordius: primordiusSprite,
  emberwolf: emberwolfSprite,
  aquafin: aquafinSprite,
  leafpup: leafpupSprite,
  sparkpup: sparkpupSprite,
  zephyrkit: zephyrkitSprite,
  mudpup: mudpupSprite,
};

export function getSpeciesSprite(speciesId: string): string | null {
  return SPECIES_SPRITES[speciesId.toLowerCase()] || null;
}

export function getLegendaryDragonSprite(dragonId: string): string | null {
  return LEGENDARY_DRAGON_SPRITES[dragonId.toLowerCase()] || null;
}

export function hasCustomSprite(speciesId: string): boolean {
  return speciesId.toLowerCase() in SPECIES_SPRITES;
}
