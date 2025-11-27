import { useCallback, useRef, useEffect } from 'react';
import { api, GameState } from '@/lib/api';
import { Player, Rival, Pokemon } from '@/game/types';
import { TILE_SIZE } from '@/game/constants';

interface SaveData {
  position: { x: number; y: number };
  level: number;
  money: number;
  inventory: { 
    captureDevices: number; 
    potions: number;
    oranBerries: number;
    sitrusBerries: number;
    powerChips: number;
    shieldChips: number;
  };
  team: Pokemon[];
  storageBox?: Pokemon[];
}

export function useGamePersistence(isAuthenticated: boolean) {
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastSaveRef = useRef<string>('');

  const loadGame = useCallback(async (): Promise<GameState | null> => {
    if (!isAuthenticated) return null;
    
    try {
      return await api.game.load();
    } catch (error) {
      console.error('Failed to load game:', error);
      return null;
    }
  }, [isAuthenticated]);

  const saveGame = useCallback(async (data: SaveData) => {
    if (!isAuthenticated) return;
    
    const dataHash = JSON.stringify(data);
    if (dataHash === lastSaveRef.current) return;
    
    try {
      await api.game.save(data);
      lastSaveRef.current = dataHash;
    } catch (error) {
      console.error('Failed to save game:', error);
    }
  }, [isAuthenticated]);

  const debouncedSave = useCallback((data: SaveData, delay = 2000) => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    
    saveTimeoutRef.current = setTimeout(() => {
      saveGame(data);
    }, delay);
  }, [saveGame]);

  const updateRival = useCallback(async (rival: Rival) => {
    try {
      await api.rivals.update(rival.id, {
        position: rival.position,
        level: rival.level,
        state: rival.state,
        stats: rival.stats,
        team: rival.team,
      });
    } catch (error) {
      console.error('Failed to update rival:', error);
    }
  }, []);

  const logBattle = useCallback(async (
    rivalId: string, 
    winner: 'player' | 'rival' | 'escape', 
    reward?: number
  ) => {
    if (!isAuthenticated) return;
    
    try {
      await api.battles.log({ rivalId, winner, reward });
    } catch (error) {
      console.error('Failed to log battle:', error);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  return {
    loadGame,
    saveGame,
    debouncedSave,
    updateRival,
    logBattle,
  };
}

export function transformLoadedPlayer(data: GameState['player']): Player {
  return {
    id: data.id,
    type: 'player',
    position: data.position,
    targetPosition: data.position,
    direction: 'down',
    isMoving: false,
    sprite: 'player',
    name: data.name,
    level: data.level,
    team: data.team,
    storageBox: (data as any).storageBox ?? [],
    money: data.money,
    inventory: {
      captureDevices: data.inventory?.captureDevices ?? 2,
      potions: data.inventory?.potions ?? 1,
      oranBerries: (data.inventory as any)?.oranBerries ?? 0,
      sitrusBerries: (data.inventory as any)?.sitrusBerries ?? 0,
      powerChips: (data.inventory as any)?.powerChips ?? 0,
      shieldChips: (data.inventory as any)?.shieldChips ?? 0,
    },
  };
}

export function transformLoadedRivals(data: GameState['rivals']): Rival[] {
  return data.map(r => ({
    id: r.id,
    type: 'rival' as const,
    position: r.position,
    targetPosition: r.position,
    direction: 'down' as const,
    isMoving: false,
    sprite: 'rival',
    name: r.name,
    level: r.level,
    team: r.team,
    state: r.state,
    stats: r.stats,
  }));
}
