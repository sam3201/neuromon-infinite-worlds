import React, { useEffect, useRef, useState } from 'react';
import { Player, Rival, Tile, Entity, WildPokemon, RarityType } from '../../game/types';
import { TILE_SIZE, VIEW_DISTANCE, MOVEMENT_SPEED, TILE_COLORS, TYPE_COLORS } from '../../game/constants';
import { getTileAt } from '../../game/world-generator';
import { getSpriteFilterValue, getCanvasGlowStyle, getRarityGlowColor } from '../../game/sprite-utils';
import { useInterval, useKeyPress } from 'react-use';
import playerSprite from '@assets/generated_images/player_character_sprite_clean.png';
import rivalSprite from '@assets/generated_images/rival_character_sprite_clean.png';
import terrainTileset from '@assets/generated_images/terrain_tileset_sprite_sheet.png';
import treesSprite from '@assets/generated_images/tree_and_decoration_sprites.png';
import waterEffects from '@assets/generated_images/water_and_effects_tiles.png';
import centerSprite from '@assets/generated_images/healing_center_building_sprite.png';
import fireMonSprite from '@assets/generated_images/pixel_art_monster_fire_type.png';
import waterMonSprite from '@assets/generated_images/pixel_art_monster_water_type.png';
import grassMonSprite from '@assets/generated_images/pixel_art_monster_grass_type.png';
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

const CUSTOM_SPRITE_MAP: Record<string, string> = {
  ignitron: ignitronSprite,
  tsunamis: tsunamisSprite,
  verdantis: verdantisSprite,
  zephyrus: zephyrusSprite,
  voltarix: voltarixSprite,
  terrakron: terrakronSprite,
  cosmicon: cosmiconSprite,
  primordius: primordiusSprite,
  emberwolf: emberwolfSprite,
  blazewolf: emberwolfSprite,
  aquafin: aquafinSprite,
  tidalfin: aquafinSprite,
  leafpup: leafpupSprite,
  forestwolf: leafpupSprite,
  sparkpup: sparkpupSprite,
  thunderdog: sparkpupSprite,
  zephyrkit: zephyrkitSprite,
  stormcat: zephyrkitSprite,
  mudpup: mudpupSprite,
  clayhound: mudpupSprite,
};

interface GameCanvasProps {
  player: Player;
  rivals: Rival[];
  wildPokemon?: WildPokemon[];
  mobileInput?: { dx: number; dy: number };
  onPlayerMove: (newPos: { x: number, y: number }) => void;
  onRivalMove: (id: string, newPos: { x: number, y: number }) => void;
  onEncounter: (rivalId: string) => void;
  onWildEncounter?: (wildId: string) => void;
  onEnterCenter: () => void;
}

const TILESET_TILE_SIZE = 256;
const TREE_TILE_SIZE = 341;
const TREE_DISPLAY_SIZE = Math.floor(TILE_SIZE * 1.5);

const TERRAIN_MAP: Record<string, { row: number; col: number }> = {
  grass: { row: 0, col: 0 },
  water: { row: 0, col: 1 },
  sand: { row: 0, col: 2 },
  mountain: { row: 1, col: 0 },
  forest: { row: 1, col: 2 },
  cave: { row: 1, col: 3 },
  volcano: { row: 2, col: 0 },
  crystal: { row: 2, col: 1 },
  storm: { row: 2, col: 2 },
  city: { row: 3, col: 2 },
  center: { row: 0, col: 0 },
};

const TREE_VARIANTS = [
  { row: 0, col: 0 },
  { row: 1, col: 0 },
  { row: 0, col: 1 },
];

export function GameCanvas({ player, rivals, wildPokemon = [], mobileInput, onPlayerMove, onRivalMove, onEncounter, onWildEncounter, onEnterCenter }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const wKeyState = useKeyPress('w');
  const sKeyState = useKeyPress('s');
  const aKeyState = useKeyPress('a');
  const dKeyState = useKeyPress('d');
  const upKeyState = useKeyPress('ArrowUp');
  const downKeyState = useKeyPress('ArrowDown');
  const leftKeyState = useKeyPress('ArrowLeft');
  const rightKeyState = useKeyPress('ArrowRight');
  
  const up = (wKeyState?.[0] ?? false) || (upKeyState?.[0] ?? false);
  const down = (sKeyState?.[0] ?? false) || (downKeyState?.[0] ?? false);
  const left = (aKeyState?.[0] ?? false) || (leftKeyState?.[0] ?? false);
  const right = (dKeyState?.[0] ?? false) || (rightKeyState?.[0] ?? false);

  const [assetsLoaded, setAssetsLoaded] = useState(false);
  const playerImg = useRef<HTMLImageElement>(new Image());
  const rivalImg = useRef<HTMLImageElement>(new Image());
  const terrainImg = useRef<HTMLImageElement>(new Image());
  const treesImg = useRef<HTMLImageElement>(new Image());
  const waterImg = useRef<HTMLImageElement>(new Image());
  const centerImg = useRef<HTMLImageElement>(new Image());
  const fireMonImg = useRef<HTMLImageElement>(new Image());
  const waterMonImg = useRef<HTMLImageElement>(new Image());
  const grassMonImg = useRef<HTMLImageElement>(new Image());
  const customSpriteCache = useRef<Map<string, HTMLImageElement>>(new Map());

  const getCustomSprite = (name: string): HTMLImageElement | null => {
    const key = name.toLowerCase();
    if (customSpriteCache.current.has(key)) {
      const img = customSpriteCache.current.get(key)!;
      if (img.complete && img.naturalWidth > 0) return img;
    }
    const spriteSrc = CUSTOM_SPRITE_MAP[key];
    if (spriteSrc) {
      if (!customSpriteCache.current.has(key)) {
        const img = new Image();
        img.src = spriteSrc;
        customSpriteCache.current.set(key, img);
      }
      const img = customSpriteCache.current.get(key)!;
      if (img.complete && img.naturalWidth > 0) return img;
    }
    return null;
  };

  const getMonsterSpriteImg = (element: string) => {
    switch (element) {
      case 'fire': return fireMonImg.current;
      case 'water': return waterMonImg.current;
      case 'grass': return grassMonImg.current;
      case 'wind': return grassMonImg.current;
      case 'electric': return fireMonImg.current;
      case 'earth': return grassMonImg.current;
      case 'plasma': return fireMonImg.current;
      case 'dragon': return fireMonImg.current;
      default: return fireMonImg.current;
    }
  };

  const getElementHueOffset = (element: string): number => {
    switch (element) {
      case 'fire': return 0;
      case 'water': return 0;
      case 'grass': return 0;
      case 'wind': return 180;
      case 'electric': return 60;
      case 'earth': return 30;
      case 'plasma': return 270;
      case 'dragon': return 300;
      default: return 0;
    }
  };

  useEffect(() => {
    let loaded = 0;
    const total = 9;
    const onLoad = () => {
      loaded++;
      if (loaded === total) setAssetsLoaded(true);
    };
    
    playerImg.current.src = playerSprite;
    playerImg.current.onload = onLoad;
    
    rivalImg.current.src = rivalSprite;
    rivalImg.current.onload = onLoad;

    terrainImg.current.src = terrainTileset;
    terrainImg.current.onload = onLoad;

    treesImg.current.src = treesSprite;
    treesImg.current.onload = onLoad;

    waterImg.current.src = waterEffects;
    waterImg.current.onload = onLoad;

    centerImg.current.src = centerSprite;
    centerImg.current.onload = onLoad;

    fireMonImg.current.src = fireMonSprite;
    fireMonImg.current.onload = onLoad;

    waterMonImg.current.src = waterMonSprite;
    waterMonImg.current.onload = onLoad;

    grassMonImg.current.src = grassMonSprite;
    grassMonImg.current.onload = onLoad;
  }, []);

  const drawTerrain = (
    ctx: CanvasRenderingContext2D,
    tileType: string,
    screenX: number,
    screenY: number,
    variant: number,
    time: number
  ) => {
    ctx.globalCompositeOperation = 'source-over';
    
    ctx.fillStyle = TILE_COLORS[tileType] || '#fff';
    ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
    
    const terrainCoords = TERRAIN_MAP[tileType];
    if (terrainCoords && terrainImg.current.complete && terrainImg.current.naturalWidth > 0) {
      const srcX = terrainCoords.col * TILESET_TILE_SIZE;
      const srcY = terrainCoords.row * TILESET_TILE_SIZE;
      
      ctx.drawImage(
        terrainImg.current,
        srcX, srcY, TILESET_TILE_SIZE, TILESET_TILE_SIZE,
        screenX, screenY, TILE_SIZE, TILE_SIZE
      );
    }
  };

  const drawTreeDecoration = (
    ctx: CanvasRenderingContext2D,
    screenX: number,
    screenY: number,
    variant: number
  ) => {
    if (!treesImg.current.complete || treesImg.current.naturalWidth === 0) return;
    
    const treeVariant = TREE_VARIANTS[variant % TREE_VARIANTS.length];
    const srcX = treeVariant.col * TREE_TILE_SIZE;
    const srcY = treeVariant.row * TREE_TILE_SIZE;
    
    const offsetX = (TREE_DISPLAY_SIZE - TILE_SIZE) / 2;
    const offsetY = TREE_DISPLAY_SIZE - TILE_SIZE;
    
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(
      treesImg.current,
      srcX, srcY, TREE_TILE_SIZE, TREE_TILE_SIZE,
      screenX - offsetX, screenY - offsetY, TREE_DISPLAY_SIZE, TREE_DISPLAY_SIZE
    );
  };

  const drawWaterEffect = (
    ctx: CanvasRenderingContext2D,
    screenX: number,
    screenY: number,
    time: number,
    x: number,
    y: number
  ) => {
    const wave = Math.sin(time * 2 + x * 0.5 + y * 0.3) * 0.15;
    ctx.globalAlpha = 0.3 + wave;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE / 4);
    ctx.fillRect(screenX, screenY + TILE_SIZE / 2, TILE_SIZE, TILE_SIZE / 6);
    ctx.globalAlpha = 1;
  };

  const drawTileEffects = (
    ctx: CanvasRenderingContext2D,
    tileType: string,
    screenX: number,
    screenY: number,
    variant: number,
    time: number,
    x: number,
    y: number
  ) => {
    if (tileType === 'forest') {
      drawTreeDecoration(ctx, screenX, screenY, variant);
    } else if (tileType === 'water') {
      drawWaterEffect(ctx, screenX, screenY, time, x, y);
    } else if (tileType === 'volcano') {
      const glow = Math.sin(time * 3) * 0.2 + 0.8;
      ctx.globalAlpha = glow * 0.4;
      ctx.fillStyle = '#ff6600';
      ctx.fillRect(screenX + 8, screenY + 8, TILE_SIZE - 16, TILE_SIZE - 16);
      ctx.globalAlpha = 1;
    } else if (tileType === 'crystal') {
      ctx.globalAlpha = 0.4 + Math.sin(time * 2 + variant) * 0.2;
      ctx.fillStyle = '#e879f9';
      ctx.fillRect(screenX + variant * 5, screenY + 8, 12, 24);
      ctx.fillRect(screenX + 28, screenY + variant * 4, 10, 18);
      ctx.globalAlpha = 1;
    } else if (tileType === 'storm') {
      if (Math.random() > 0.97) {
        ctx.fillStyle = '#fff';
        ctx.fillRect(screenX + Math.random() * TILE_SIZE, screenY, 2, TILE_SIZE);
      }
    } else if (tileType === 'cave') {
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(screenX + 4, screenY + 4, TILE_SIZE - 8, TILE_SIZE - 8);
    }
  };

  useEffect(() => {
    let animationFrameId: number;

    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas || !assetsLoaded) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.imageSmoothingEnabled = false;

      ctx.fillStyle = '#111';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      const playerTileX = Math.floor(player.position.x / TILE_SIZE);
      const playerTileY = Math.floor(player.position.y / TILE_SIZE);

      const rangeX = Math.ceil(canvas.width / TILE_SIZE / 2) + 2;
      const rangeY = Math.ceil(canvas.height / TILE_SIZE / 2) + 2;

      const time = Date.now() / 1000;

      for (let y = playerTileY - rangeY; y <= playerTileY + rangeY; y++) {
        for (let x = playerTileX - rangeX; x <= playerTileX + rangeX; x++) {
          const tile = getTileAt(x, y);
          
          const screenX = Math.floor((x * TILE_SIZE) - player.position.x + centerX);
          const screenY = Math.floor((y * TILE_SIZE) - player.position.y + centerY);

          const variant = tile.variant || 0;

          drawTerrain(ctx, tile.type, screenX, screenY, variant, time);
          
          if (tile.type !== 'center') {
            drawTileEffects(ctx, tile.type, screenX, screenY, variant, time, x, y);
          }

          if (tile.type === 'center') {
            ctx.globalCompositeOperation = 'source-over';
            ctx.drawImage(
              centerImg.current, 
              0, 0, centerImg.current.naturalWidth, centerImg.current.naturalHeight, 
              screenX - TILE_SIZE / 2, screenY - TILE_SIZE, TILE_SIZE * 2, TILE_SIZE * 2
            );
          }
        }
      }

      rivals.forEach(rival => {
        const rivalScreenX = Math.floor(rival.position.x - player.position.x + centerX);
        const rivalScreenY = Math.floor(rival.position.y - player.position.y + centerY);
        
        if (rivalScreenX > -TILE_SIZE && rivalScreenX < canvas.width && 
            rivalScreenY > -TILE_SIZE && rivalScreenY < canvas.height) {
            
            const bob = Math.sin(Date.now() / 200 + parseInt(rival.id.slice(-1)) * 100) * 2;
            
            ctx.globalCompositeOperation = 'source-over';
            ctx.drawImage(
                rivalImg.current, 
                0, 0, rivalImg.current.naturalWidth, rivalImg.current.naturalHeight,
                rivalScreenX, rivalScreenY + bob, TILE_SIZE, TILE_SIZE
            );
            
            ctx.font = '10px "Press Start 2P"';
            ctx.fillStyle = '#ff4444';
            ctx.textAlign = 'center';
            ctx.fillText(rival.name, rivalScreenX + TILE_SIZE/2, rivalScreenY - 5 + bob);
        }
      });

      wildPokemon.filter(w => w.isAlive).forEach(wild => {
        const wildScreenX = Math.floor(wild.position.x - player.position.x + centerX);
        const wildScreenY = Math.floor(wild.position.y - player.position.y + centerY);
        
        if (wildScreenX > -TILE_SIZE * 2 && wildScreenX < canvas.width + TILE_SIZE && 
            wildScreenY > -TILE_SIZE * 2 && wildScreenY < canvas.height + TILE_SIZE) {
            
            const bob = Math.sin(Date.now() / 200 + wild.id.charCodeAt(0) * 50) * 3;
            const wildSize = Math.floor(TILE_SIZE * 0.8);
            const offset = (TILE_SIZE - wildSize) / 2;

            const glowStyle = getCanvasGlowStyle(ctx, wild.rarity, wild.isBoss, wild.isMega, time);
            if (glowStyle.alpha > 0) {
              ctx.globalAlpha = glowStyle.alpha;
              ctx.fillStyle = glowStyle.color;
              ctx.beginPath();
              ctx.arc(wildScreenX + TILE_SIZE / 2, wildScreenY + TILE_SIZE / 2 + bob, wildSize * 0.8, 0, Math.PI * 2);
              ctx.fill();
              ctx.globalAlpha = 1;
            }
            
            ctx.globalCompositeOperation = 'source-over';
            const customSprite = getCustomSprite(wild.name);
            const spriteImg = customSprite || getMonsterSpriteImg(wild.element);
            if (spriteImg.complete && spriteImg.naturalWidth > 0) {
              if (!customSprite) {
                const elementHueOffset = getElementHueOffset(wild.element);
                const spriteVariantHue = getSpriteFilterValue(wild.spriteVariant || 0);
                const combinedHue = elementHueOffset + spriteVariantHue;
                ctx.filter = `hue-rotate(${combinedHue}deg)`;
              }
              
              ctx.drawImage(
                spriteImg,
                0, 0, spriteImg.naturalWidth, spriteImg.naturalHeight,
                wildScreenX + offset, wildScreenY + offset + bob, wildSize, wildSize
              );
              
              ctx.filter = 'none';
            } else {
              ctx.fillStyle = TYPE_COLORS[wild.element] || '#888';
              ctx.fillRect(wildScreenX + offset, wildScreenY + offset + bob, wildSize, wildSize);
            }
            
            ctx.font = '8px "Press Start 2P"';
            ctx.textAlign = 'center';
            
            if (wild.isMega) {
              ctx.save();
              ctx.shadowColor = '#a855f7';
              ctx.shadowBlur = 8;
              ctx.fillStyle = '#d946ef';
              ctx.fillText('MEGA', wildScreenX + TILE_SIZE/2, wildScreenY - 18 + bob);
              ctx.restore();
            } else if (wild.isBoss) {
              ctx.save();
              ctx.shadowColor = '#fbbf24';
              ctx.shadowBlur = 6;
              ctx.fillStyle = '#fcd34d';
              ctx.fillText('BOSS', wildScreenX + TILE_SIZE/2, wildScreenY - 18 + bob);
              ctx.restore();
            } else if (wild.rarity === 'rare') {
              ctx.save();
              ctx.shadowColor = '#eab308';
              ctx.shadowBlur = 4;
              ctx.fillStyle = '#fde047';
              ctx.fillText('✦', wildScreenX + TILE_SIZE/2, wildScreenY - 18 + bob);
              ctx.restore();
            } else if (wild.rarity === 'legendary') {
              ctx.save();
              ctx.shadowColor = '#a855f7';
              ctx.shadowBlur = 6;
              ctx.fillStyle = '#c084fc';
              ctx.fillText('★', wildScreenX + TILE_SIZE/2, wildScreenY - 18 + bob);
              ctx.restore();
            }
            
            ctx.fillStyle = TYPE_COLORS[wild.element] || '#fff';
            ctx.fillText(wild.name, wildScreenX + TILE_SIZE/2, wildScreenY - 8 + bob);
            
            ctx.font = '6px "Press Start 2P"';
            ctx.fillStyle = '#aaa';
            ctx.fillText(`Lv${wild.level}`, wildScreenX + TILE_SIZE/2, wildScreenY + TILE_SIZE + 8 + bob);
        }
      });

      const playerBob = Math.sin(Date.now() / 200) * 2;
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(
        playerImg.current,
        0, 0, playerImg.current.naturalWidth, playerImg.current.naturalHeight,
        centerX, centerY + playerBob, TILE_SIZE, TILE_SIZE
      );

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animationFrameId);
  }, [player, rivals, wildPokemon, assetsLoaded]);

  const playerPosRef = useRef(player.position);
  const rivalsRef = useRef(rivals);
  const wildPokemonRef = useRef(wildPokemon);
  const onPlayerMoveRef = useRef(onPlayerMove);
  const onEncounterRef = useRef(onEncounter);
  const onWildEncounterRef = useRef(onWildEncounter);
  const onEnterCenterRef = useRef(onEnterCenter);

  useEffect(() => { playerPosRef.current = player.position; }, [player.position]);
  useEffect(() => { rivalsRef.current = rivals; }, [rivals]);
  useEffect(() => { wildPokemonRef.current = wildPokemon; }, [wildPokemon]);
  useEffect(() => { onPlayerMoveRef.current = onPlayerMove; }, [onPlayerMove]);
  useEffect(() => { onEncounterRef.current = onEncounter; }, [onEncounter]);
  useEffect(() => { onWildEncounterRef.current = onWildEncounter; }, [onWildEncounter]);
  useEffect(() => { onEnterCenterRef.current = onEnterCenter; }, [onEnterCenter]);

  useEffect(() => {
    const interval = setInterval(() => {
      let dx = 0;
      let dy = 0;
      
      if (up) dy -= MOVEMENT_SPEED;
      if (down) dy += MOVEMENT_SPEED;
      if (left) dx -= MOVEMENT_SPEED;
      if (right) dx += MOVEMENT_SPEED;

      if (mobileInput) {
        dx += mobileInput.dx * MOVEMENT_SPEED;
        dy += mobileInput.dy * MOVEMENT_SPEED;
      }

      if (dx !== 0 || dy !== 0) {
        const currentPos = playerPosRef.current;
        const newX = currentPos.x + dx;
        const newY = currentPos.y + dy;
        
        const tileX = Math.floor((newX + TILE_SIZE/2) / TILE_SIZE);
        const tileY = Math.floor((newY + TILE_SIZE/2) / TILE_SIZE);
        const tile = getTileAt(tileX, tileY);

        if (!tile.collision) {
           onPlayerMoveRef.current({ x: newX, y: newY });
           
           if (tile.type === 'center') {
               onEnterCenterRef.current();
           }
        }
      }
      
      const currentPos = playerPosRef.current;
      rivalsRef.current.forEach(rival => {
        const dist = Math.sqrt(
            Math.pow(currentPos.x - rival.position.x, 2) + 
            Math.pow(currentPos.y - rival.position.y, 2)
        );
        
        if (dist < TILE_SIZE) {
            onEncounterRef.current(rival.id);
        }
      });

      wildPokemonRef.current.filter(w => w.isAlive).forEach(wild => {
        const dist = Math.sqrt(
            Math.pow(currentPos.x - wild.position.x, 2) + 
            Math.pow(currentPos.y - wild.position.y, 2)
        );
        
        if (dist < TILE_SIZE * 0.8 && onWildEncounterRef.current) {
            onWildEncounterRef.current(wild.id);
        }
      });

    }, 1000 / 60);

    return () => clearInterval(interval);
  }, [up, down, left, right, mobileInput]);

  return (
    <canvas 
      ref={canvasRef} 
      width={800} 
      height={600}
      className="w-full h-full image-pixelated bg-black block"
    />
  );
}
