import { Player, Rival, Pokemon, ElementType, RarityType, BiomeType, NeuralState } from '@/game/types';

const API_BASE = '/api';

export interface WildPokemonData {
  id: string;
  name: string;
  element: ElementType;
  rarity: RarityType;
  level: number;
  hp: number;
  maxHp: number;
  attack: number;
  defense: number;
  moves: string[];
  sprite: string;
  position: { x: number; y: number };
  neuralState: NeuralState;
  survivalTime: number;
  battlesWon: number;
  isBoss: boolean;
  isMega: boolean;
  isAlive: boolean;
  areaId: string;
}

export interface AreaData {
  id: string;
  areaNumber: number;
  seed: number;
  biome: BiomeType;
  minLevel: number;
  maxLevel: number;
  inheritedWeights?: NeuralState;
  isCompleted: boolean;
  megaId?: string;
}

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    credentials: 'include',
  });
  
  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || 'Request failed');
  }
  
  return res.json();
}

export interface AuthUser {
  id: string;
  username: string;
}

export interface World {
  id: string;
  name: string;
  mode: 'single' | 'multiplayer';
  maxPlayers: number;
  seed: number;
  isActive: boolean;
  createdAt?: string;
  playerCount?: number;
}

export interface LobbyPlayer {
  id: string;
  playerId: string;
  playerName: string;
  isReady: boolean;
  isHost: boolean;
}

export interface Lobby {
  id: string;
  name: string;
  hostId: string;
  hostName: string;
  worldSeed: number;
  maxPlayers: number;
  isPublic: boolean;
  isStarted: boolean;
  playerCount: number;
  players: LobbyPlayer[];
  createdAt?: string;
}

export interface GameState {
  player: {
    id: string;
    name: string;
    level: number;
    position: { x: number; y: number };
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
  };
  rivals: Array<{
    id: string;
    name: string;
    level: number;
    position: { x: number; y: number };
    state: 'exploring' | 'chasing' | 'battling' | 'idle' | 'training';
    stats: { wins: number; losses: number; episodes: number };
    team: Pokemon[];
  }>;
}

export const api = {
  auth: {
    async register(username: string, password: string): Promise<{ user: AuthUser; playerId: string }> {
      return fetchJson(`${API_BASE}/auth/register`, {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
    },

    async login(username: string, password: string): Promise<{ user: AuthUser }> {
      return fetchJson(`${API_BASE}/auth/login`, {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
    },

    async logout(): Promise<void> {
      await fetchJson(`${API_BASE}/auth/logout`, { method: 'POST' });
    },

    async me(): Promise<{ user: AuthUser }> {
      return fetchJson(`${API_BASE}/auth/me`);
    },
  },

  game: {
    async load(): Promise<GameState> {
      return fetchJson(`${API_BASE}/game/load`);
    },

    async save(data: {
      position?: { x: number; y: number };
      level?: number;
      money?: number;
      inventory?: { 
        captureDevices: number; 
        potions: number;
        oranBerries: number;
        sitrusBerries: number;
        powerChips: number;
        shieldChips: number;
      };
      team?: Pokemon[];
      storageBox?: Pokemon[];
    }): Promise<void> {
      await fetchJson(`${API_BASE}/game/save`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    },

    async updateInventory(inventory: { 
      captureDevices: number; 
      potions: number;
      oranBerries: number;
      sitrusBerries: number;
      powerChips: number;
      shieldChips: number;
    }): Promise<void> {
      await fetchJson(`${API_BASE}/game/inventory`, {
        method: 'PATCH',
        body: JSON.stringify({ inventory }),
      });
    },
  },

  rivals: {
    async getAll(): Promise<GameState['rivals']> {
      return fetchJson(`${API_BASE}/rivals`);
    },

    async update(id: string, data: {
      position?: { x: number; y: number };
      level?: number;
      state?: string;
      stats?: { wins: number; losses: number; episodes: number };
      team?: Pokemon[];
    }): Promise<void> {
      await fetchJson(`${API_BASE}/rivals/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    },
  },

  battles: {
    async log(data: {
      rivalId: string;
      winner: 'player' | 'rival' | 'escape';
      reward?: number;
      battleDataJson?: any;
    }): Promise<void> {
      await fetchJson(`${API_BASE}/battles/log`, {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
  },

  worlds: {
    async getAll(): Promise<World[]> {
      return fetchJson(`${API_BASE}/worlds`);
    },

    async create(data: { name: string; mode: 'single' | 'multiplayer'; maxPlayers?: number }): Promise<World> {
      return fetchJson(`${API_BASE}/worlds`, {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },

    async get(id: string): Promise<World> {
      return fetchJson(`${API_BASE}/worlds/${id}`);
    },

    async delete(id: string): Promise<void> {
      await fetchJson(`${API_BASE}/worlds/${id}`, { method: 'DELETE' });
    },
  },

  lobbies: {
    async create(name: string, maxPlayers: number = 6): Promise<Lobby> {
      return fetchJson(`${API_BASE}/lobbies`, {
        method: 'POST',
        body: JSON.stringify({ name, maxPlayers }),
      });
    },

    async list(): Promise<Lobby[]> {
      return fetchJson(`${API_BASE}/lobbies`);
    },

    async get(id: string): Promise<Lobby> {
      return fetchJson(`${API_BASE}/lobbies/${id}`);
    },

    async join(id: string): Promise<Lobby> {
      return fetchJson(`${API_BASE}/lobbies/${id}/join`, {
        method: 'POST',
      });
    },

    async leave(id: string): Promise<void> {
      await fetchJson(`${API_BASE}/lobbies/${id}/leave`, {
        method: 'POST',
      });
    },

    async ready(id: string, isReady: boolean): Promise<void> {
      await fetchJson(`${API_BASE}/lobbies/${id}/ready`, {
        method: 'POST',
        body: JSON.stringify({ isReady }),
      });
    },

    async start(id: string): Promise<{ worldId: string }> {
      return fetchJson(`${API_BASE}/lobbies/${id}/start`, {
        method: 'POST',
      });
    },

    async delete(id: string): Promise<void> {
      await fetchJson(`${API_BASE}/lobbies/${id}`, { method: 'DELETE' });
    },
  },

  areas: {
    async getCurrent(): Promise<{ area: AreaData; wildPokemon: WildPokemonData[] }> {
      return fetchJson(`${API_BASE}/areas/current`);
    },
    async progressToNext(): Promise<{ area: AreaData; wildPokemon: WildPokemonData[] }> {
      return fetchJson(`${API_BASE}/areas/next`, { method: 'POST' });
    }
  },

  wild: {
    async getByArea(areaId: string): Promise<WildPokemonData[]> {
      return fetchJson(`${API_BASE}/wild/${areaId}`);
    },
    async getMega(areaId: string): Promise<WildPokemonData | null> {
      return fetchJson(`${API_BASE}/wild/${areaId}/mega`);
    },
    async startBattle(wildId: string): Promise<WildPokemonData> {
      return fetchJson(`${API_BASE}/wild/${wildId}/battle`, { method: 'POST' });
    },
    async defeat(wildId: string, captured: boolean): Promise<{ wasMega: boolean; canProgress: boolean; capturedPokemon?: any }> {
      return fetchJson(`${API_BASE}/wild/${wildId}/defeat`, { 
        method: 'POST',
        body: JSON.stringify({ captured })
      });
    }
  },
};
