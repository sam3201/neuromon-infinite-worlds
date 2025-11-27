import { RarityType } from './types';

export function getSpriteFilter(variant: number): string {
  const hueRotate = (variant % 16) * 22.5;
  return `hue-rotate(${hueRotate}deg)`;
}

export function getSpriteFilterValue(variant: number): number {
  return (variant % 16) * 22.5;
}

export function getRarityGlow(rarity: RarityType): string {
  switch (rarity) {
    case 'common': return 'none';
    case 'uncommon': return '0 0 10px rgba(59, 130, 246, 0.5)';
    case 'rare': return '0 0 15px rgba(234, 179, 8, 0.6)';
    case 'legendary': return '0 0 20px rgba(168, 85, 247, 0.8)';
  }
}

export function getRarityGlowColor(rarity: RarityType): { color: string; alpha: number; radius: number } {
  switch (rarity) {
    case 'common': return { color: 'transparent', alpha: 0, radius: 0 };
    case 'uncommon': return { color: '#3b82f6', alpha: 0.5, radius: 10 };
    case 'rare': return { color: '#eab308', alpha: 0.6, radius: 15 };
    case 'legendary': return { color: '#a855f7', alpha: 0.8, radius: 20 };
  }
}

export function getRarityAnimation(rarity: RarityType): string {
  return rarity === 'legendary' ? 'animate-legendary-pulse' : '';
}

export function getSpriteStyle(variant: number, rarity: RarityType): React.CSSProperties {
  return {
    filter: getSpriteFilter(variant),
    boxShadow: getRarityGlow(rarity),
  };
}

export function getCanvasGlowStyle(
  ctx: CanvasRenderingContext2D,
  rarity: RarityType,
  isBoss: boolean,
  isMega: boolean,
  time: number
): { color: string; blur: number; alpha: number } {
  if (isMega) {
    const pulse = Math.sin(time * 4) * 0.3 + 0.7;
    return { color: '#a855f7', blur: 15, alpha: pulse * 0.8 };
  }
  
  if (isBoss) {
    const pulse = Math.sin(time * 3) * 0.2 + 0.8;
    return { color: '#fbbf24', blur: 12, alpha: pulse * 0.6 };
  }
  
  const glowData = getRarityGlowColor(rarity);
  if (rarity === 'legendary') {
    const pulse = Math.sin(time * 2) * 0.2 + 0.8;
    return { color: glowData.color, blur: glowData.radius, alpha: pulse * glowData.alpha };
  }
  
  return { color: glowData.color, blur: glowData.radius, alpha: glowData.alpha };
}

export function applyCanvasHueRotate(
  ctx: CanvasRenderingContext2D,
  variant: number
): void {
  const hue = getSpriteFilterValue(variant);
  ctx.filter = `hue-rotate(${hue}deg)`;
}

export function resetCanvasFilter(ctx: CanvasRenderingContext2D): void {
  ctx.filter = 'none';
}
