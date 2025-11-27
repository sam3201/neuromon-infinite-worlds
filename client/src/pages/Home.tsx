import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameCanvas } from '@/components/game/GameCanvas';
import { RivalAI } from '@/components/game/RivalAI';
import { BattleOverlay } from '@/components/game/BattleOverlay';
import { ShopOverlay } from '@/components/game/ShopOverlay';
import { StorageOverlay } from '@/components/game/StorageOverlay';
import { TrainingVisualizer } from '@/components/game/TrainingVisualizer';
import { MobileControls } from '@/components/game/VirtualJoystick';
import { GameOverOverlay } from '@/components/game/GameOverOverlay';
import { Player, Rival, WildPokemon, Area, Pokemon, ElementType } from '@/game/types';
import { TILE_SIZE, SHOP_PRICES, MOVEMENT_SPEED, STARTER_OPTIONS, TYPE_COLORS } from '@/game/constants';
import { generateStarterPokemon, generateRivalPokemon } from '@/game/monster-generator';
import { updateMovesForLevel } from '@/game/battle-utils';
import { createNeuralState, train, createInput } from '@/game/neural-network';
import { useAuth } from '@/hooks/use-auth';
import { useGamePersistence, transformLoadedPlayer, transformLoadedRivals } from '@/hooks/use-game-persistence';
import { useIsMobile } from '@/hooks/use-mobile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Eye, MapPin, Brain } from 'lucide-react';
import { api, WildPokemonData, AreaData } from '@/lib/api';

function AuthScreen({ onLogin, onRegister, isLoading }: { 
  onLogin: (username: string, password: string) => Promise<void>;
  onRegister: (username: string, password: string) => Promise<void>;
  isLoading: boolean;
}) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    try {
      if (mode === 'login') {
        await onLogin(username, password);
      } else {
        await onRegister(username, password);
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-gray-800 border-gray-700">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-cyan-400 font-mono tracking-wider">
            NEURO_MON
          </CardTitle>
          <p className="text-gray-400 text-sm mt-2">Neural Network Battle Simulation</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Input
                data-testid="input-username"
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="bg-gray-700 border-gray-600 text-white"
                required
              />
            </div>
            <div>
              <Input
                data-testid="input-password"
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-gray-700 border-gray-600 text-white"
                required
              />
            </div>
            {error && (
              <p data-testid="text-error" className="text-red-400 text-sm">{error}</p>
            )}
            <Button
              data-testid="button-submit-auth"
              type="submit"
              disabled={isLoading}
              className="w-full bg-cyan-600 hover:bg-cyan-500"
            >
              {isLoading ? 'Loading...' : mode === 'login' ? 'Login' : 'Create Account'}
            </Button>
            <Button
              data-testid="button-toggle-mode"
              type="button"
              variant="ghost"
              className="w-full text-gray-400 hover:text-white"
              onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
            >
              {mode === 'login' ? 'Need an account? Register' : 'Have an account? Login'}
            </Button>
          </form>
          
          <div className="mt-6 pt-4 border-t border-gray-700 space-y-2">
            <Button
              data-testid="button-multiplayer"
              variant="ghost"
              className="w-full text-cyan-400 hover:text-cyan-300 hover:bg-cyan-900/20"
              onClick={() => window.location.href = '/lobbies'}
            >
              🎮 Multiplayer Lobbies
            </Button>
            <Button
              data-testid="button-experiment-mode"
              variant="ghost"
              className="w-full text-purple-400 hover:text-purple-300 hover:bg-purple-900/20"
              onClick={() => window.location.href = '/experiment'}
            >
              🧪 AI vs AI Experiment Mode
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StarterSelectionScreen({ onSelect }: { onSelect: (element: 'fire' | 'water' | 'grass') => void }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-purple-900/20 to-black flex flex-col items-center justify-center p-4">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-cyan-400 font-mono tracking-wider mb-2">
          CHOOSE YOUR PARTNER
        </h1>
        <p className="text-gray-400">Select your first NeuroMon to begin your journey</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl">
        {STARTER_OPTIONS.map((starter) => (
          <button
            key={starter.id}
            data-testid={`button-starter-${starter.element}`}
            onClick={() => onSelect(starter.element as 'fire' | 'water' | 'grass')}
            className="group relative bg-gray-800/80 border-2 border-gray-700 hover:border-cyan-500 rounded-xl p-6 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-cyan-500/20"
          >
            <div 
              className="w-24 h-24 mx-auto mb-4 rounded-full flex items-center justify-center text-4xl"
              style={{ backgroundColor: `${TYPE_COLORS[starter.element]}20`, border: `2px solid ${TYPE_COLORS[starter.element]}` }}
            >
              {starter.element === 'fire' && '🔥'}
              {starter.element === 'water' && '💧'}
              {starter.element === 'grass' && '🌿'}
            </div>
            <h3 className="text-xl font-bold text-white mb-2">{starter.name}</h3>
            <p 
              className="text-sm font-medium mb-2"
              style={{ color: TYPE_COLORS[starter.element] }}
            >
              {starter.element.toUpperCase()} TYPE
            </p>
            <p className="text-gray-400 text-sm">{starter.description}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="text-center">
        <div className="text-cyan-400 text-2xl font-mono mb-4">NEURO_MON</div>
        <div className="text-gray-400 animate-pulse">Loading neural network...</div>
      </div>
    </div>
  );
}

export default function Home() {
  const { user, isLoading: authLoading, isAuthenticated, login, register, logout } = useAuth();
  const { loadGame, debouncedSave, updateRival, logBattle } = useGamePersistence(isAuthenticated);
  const isMobile = useIsMobile();
  
  const [gameLoading, setGameLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'idle'>('idle');
  const [showStarterSelection, setShowStarterSelection] = useState(false);
  const [showInitialBattle, setShowInitialBattle] = useState(false);
  const [mobileMove, setMobileMove] = useState({ dx: 0, dy: 0 });
  const [isGameOver, setIsGameOver] = useState(false);
  const [isSpectatorMode, setIsSpectatorMode] = useState(false);
  const [battlesWon, setBattlesWon] = useState(0);
  const [showNeuralWindow, setShowNeuralWindow] = useState(false);

  const [player, setPlayer] = useState<Player>({
    id: 'p1',
    type: 'player',
    position: { x: 100 * TILE_SIZE, y: 100 * TILE_SIZE },
    targetPosition: { x: 100 * TILE_SIZE, y: 100 * TILE_SIZE },
    direction: 'down',
    isMoving: false,
    sprite: 'player',
    name: 'User',
    level: 1,
    team: [],
    storageBox: [],
    money: 50,
    inventory: {
        captureDevices: 2,
        potions: 1,
        oranBerries: 0,
        sitrusBerries: 0,
        powerChips: 0,
        shieldChips: 0
    },
    hasSelectedStarter: false
  });

  const [rivals, setRivals] = useState<Rival[]>([]);
  const [wildPokemon, setWildPokemon] = useState<WildPokemon[]>([]);
  const [currentArea, setCurrentArea] = useState<Area | null>(null);
  const [activeBattleRivalId, setActiveBattleRivalId] = useState<string | null>(null);
  const [activeBattleWildId, setActiveBattleWildId] = useState<string | null>(null);
  const [battleWildPokemon, setBattleWildPokemon] = useState<WildPokemon | null>(null);
  const [trainingRivalId, setTrainingRivalId] = useState<string | null>(null);
  const [inShop, setInShop] = useState(false);
  const [showStorage, setShowStorage] = useState(false);
  const [showAreaTransition, setShowAreaTransition] = useState(false);
  const [defeatedMegaName, setDefeatedMegaName] = useState<string | null>(null);
  const [wildDefeatedCount, setWildDefeatedCount] = useState(0);
  const wildPollingRef = useRef<NodeJS.Timeout | null>(null);
  const [pendingAreaProgress, setPendingAreaProgress] = useState(false);

  const handleSelectStarter = useCallback((element: 'fire' | 'water' | 'grass') => {
    const starter = STARTER_OPTIONS.find(s => s.element === element)!;
    const starterMon = generateStarterPokemon(element, starter.name);
    
    setPlayer(prev => ({
      ...prev,
      team: [starterMon],
      hasSelectedStarter: true
    }));

    const rivalMon = generateRivalPokemon(element, 5, true);
    const initialNeuralState = createNeuralState();
    
    setRivals([{
      id: 'r1',
      type: 'rival',
      position: { x: 100 * TILE_SIZE + 2 * TILE_SIZE, y: 100 * TILE_SIZE },
      targetPosition: { x: 100 * TILE_SIZE + 2 * TILE_SIZE, y: 100 * TILE_SIZE },
      direction: 'left',
      isMoving: false,
      sprite: 'rival',
      name: 'AlphaZero',
      level: 5,
      team: [rivalMon],
      state: 'battling',
      stats: { wins: 0, losses: 0, episodes: 1 },
      neuralState: initialNeuralState
    }]);

    setShowStarterSelection(false);
    setShowInitialBattle(true);
    setActiveBattleRivalId('r1');
  }, []);

  const handleMobileMove = useCallback((dx: number, dy: number) => {
    if (isSpectatorMode) return;
    setMobileMove({ dx, dy });
  }, [isSpectatorMode]);

  const handleGameOver = useCallback(() => {
    setActiveBattleRivalId(null);
    setShowInitialBattle(false);
    setIsGameOver(true);
    setPlayer(prev => ({ ...prev, isGameOver: true }));
  }, []);

  const handleSpectatorMode = useCallback(() => {
    setIsGameOver(false);
    setIsSpectatorMode(true);
    setPlayer(prev => ({ ...prev, isSpectator: true, isGameOver: false }));
  }, []);

  const handleNewGame = useCallback(() => {
    setIsGameOver(false);
    setIsSpectatorMode(false);
    setBattlesWon(0);
    setPlayer({
      id: 'p1',
      type: 'player',
      position: { x: 100 * TILE_SIZE, y: 100 * TILE_SIZE },
      targetPosition: { x: 100 * TILE_SIZE, y: 100 * TILE_SIZE },
      direction: 'down',
      isMoving: false,
      sprite: 'player',
      name: 'User',
      level: 1,
      team: [],
      storageBox: [],
      money: 50,
      inventory: {
        captureDevices: 2,
        potions: 1,
        oranBerries: 0,
        sitrusBerries: 0,
        powerChips: 0,
        shieldChips: 0
      },
      hasSelectedStarter: false,
      isSpectator: false,
      isGameOver: false
    });
    setRivals([]);
    setShowStarterSelection(true);
  }, []);

  const transformWildPokemonData = useCallback((data: WildPokemonData): WildPokemon => ({
    id: data.id,
    type: 'monster' as const,
    position: { x: data.position.x * TILE_SIZE, y: data.position.y * TILE_SIZE },
    targetPosition: { x: data.position.x * TILE_SIZE, y: data.position.y * TILE_SIZE },
    direction: 'down' as const,
    isMoving: false,
    sprite: data.sprite,
    name: data.name,
    element: data.element,
    rarity: data.rarity,
    level: data.level,
    hp: data.hp,
    maxHp: data.maxHp,
    attack: data.attack,
    defense: data.defense,
    moves: data.moves,
    neuralState: data.neuralState,
    survivalTime: data.survivalTime,
    battlesWon: data.battlesWon,
    isBoss: data.isBoss,
    isMega: data.isMega,
    isAlive: data.isAlive,
    areaId: data.areaId
  }), []);

  const transformAreaData = useCallback((data: AreaData): Area => ({
    id: data.id,
    areaNumber: data.areaNumber,
    seed: data.seed,
    biome: data.biome,
    minLevel: data.minLevel,
    maxLevel: data.maxLevel,
    inheritedWeights: data.inheritedWeights,
    isCompleted: data.isCompleted,
    megaId: data.megaId,
    wildPokemon: []
  }), []);

  const loadWildPokemon = useCallback(async () => {
    if (!currentArea) return;
    try {
      const wildData = await api.wild.getByArea(currentArea.id);
      setWildPokemon(wildData.map(transformWildPokemonData));
    } catch (err) {
      console.log('Failed to load wild Pokemon:', err);
    }
  }, [currentArea, transformWildPokemonData]);

  const loadAreaAndWild = useCallback(async () => {
    try {
      const data = await api.areas.getCurrent();
      if (data.area) {
        setCurrentArea(transformAreaData(data.area));
        setWildPokemon(data.wildPokemon.map(transformWildPokemonData));
      }
    } catch (err) {
      console.log('No area data available or API not ready:', err);
    }
  }, [transformAreaData, transformWildPokemonData]);

  useEffect(() => {
    if (!isAuthenticated) {
      setGameLoading(false);
      return;
    }

    const initGame = async () => {
      setGameLoading(true);
      const gameState = await loadGame();
      
      if (gameState && gameState.player.team.length > 0) {
        setPlayer(prev => ({
          ...transformLoadedPlayer(gameState.player),
          hasSelectedStarter: true
        }));
        setRivals(transformLoadedRivals(gameState.rivals));
        await loadAreaAndWild();
      } else {
        setShowStarterSelection(true);
      }
      
      setGameLoading(false);
    };

    initGame();
  }, [isAuthenticated, loadGame, loadAreaAndWild]);

  useEffect(() => {
    if (!isAuthenticated || !player.hasSelectedStarter || !currentArea) return;
    
    if (activeBattleRivalId || activeBattleWildId) {
      if (wildPollingRef.current) {
        clearInterval(wildPollingRef.current);
        wildPollingRef.current = null;
      }
      return;
    }

    wildPollingRef.current = setInterval(() => {
      loadWildPokemon();
    }, 500);

    return () => {
      if (wildPollingRef.current) {
        clearInterval(wildPollingRef.current);
        wildPollingRef.current = null;
      }
    };
  }, [isAuthenticated, player.hasSelectedStarter, currentArea, activeBattleRivalId, activeBattleWildId, loadWildPokemon]);

  const handleWildEncounter = useCallback(async (wildId: string) => {
    if (isSpectatorMode || activeBattleRivalId || activeBattleWildId) return;
    const wild = wildPokemon.find(w => w.id === wildId);
    if (wild && wild.isAlive) {
      try {
        const battleData = await api.wild.startBattle(wildId);
        const wildBattleMon = transformWildPokemonData(battleData);
        setBattleWildPokemon(wildBattleMon);
        setActiveBattleWildId(wildId);
      } catch (err) {
        console.error('Failed to start wild battle:', err);
        setBattleWildPokemon(wild);
        setActiveBattleWildId(wildId);
      }
    }
  }, [isSpectatorMode, activeBattleRivalId, activeBattleWildId, wildPokemon, transformWildPokemonData]);

  const handleWildBattleEnd = useCallback(async (result: { winner: string; reward?: number; updatedTeam?: any[]; captured?: boolean }) => {
    const wildId = activeBattleWildId;
    const wild = battleWildPokemon;
    
    setActiveBattleWildId(null);
    setBattleWildPokemon(null);

    if (!wildId || !wild) return;

    if (result.updatedTeam) {
      setPlayer(prev => ({ ...prev, team: result.updatedTeam! }));
    }

    if (result.winner === 'player') {
      try {
        await api.wild.defeat(wildId, result.captured || false);
      } catch (err) {
        console.error('Failed to record wild defeat:', err);
      }

      setWildPokemon(prev => prev.filter(w => w.id !== wildId));
      setWildDefeatedCount(prev => prev + 1);
      setBattlesWon(prev => prev + 1);

      if (result.reward) {
        const learnedMovesMessages: string[] = [];
        const MAX_LEVEL = 100;
        
        setPlayer(prev => {
          const updatedTeam = prev.team.map(mon => {
            if (mon.level >= MAX_LEVEL) return mon;
            
            const newLevel = Math.min(mon.level + 1, MAX_LEVEL);
            const moveResult = updateMovesForLevel(mon.element as ElementType, mon.moves, newLevel);
            
            if (moveResult.learnedMoves.length > 0) {
              moveResult.learnedMoves.forEach(moveName => {
                learnedMovesMessages.push(`${mon.name} learned ${moveName}!`);
              });
            }
            
            return { 
              ...mon, 
              level: newLevel,
              moves: moveResult.moves 
            };
          });
          
          return {
            ...prev,
            money: prev.money + result.reward!,
            level: Math.min(prev.level + 1, MAX_LEVEL),
            team: updatedTeam
          };
        });
        
        setTimeout(() => {
          if (learnedMovesMessages.length > 0) {
            alert(learnedMovesMessages.join('\n'));
          }
        }, 100);
      }

      if (result.captured) {
        setPlayer(prev => ({
          ...prev,
          inventory: { ...prev.inventory, captureDevices: Math.max(0, prev.inventory.captureDevices - 1) }
        }));
        alert(`Captured ${wild.name}! Added to storage.`);
      }

      if (wild.isMega) {
        setDefeatedMegaName(wild.name);
        setShowAreaTransition(true);
      }
    } else if (result.winner === 'rival') {
      setPlayer(prev => ({ ...prev, money: Math.max(0, prev.money - 10) }));
    }
  }, [activeBattleWildId, battleWildPokemon]);

  const handleAreaProgress = useCallback(async () => {
    setShowAreaTransition(false);
    
    if (rivals.length > 0) {
      const rival = rivals[0];
      const areaLevel = currentArea ? currentArea.maxLevel : player.level;
      const rivalLevel = Math.max(player.level, areaLevel + 2);
      
      const rivalMon = generateRivalPokemon('fire', rivalLevel);
      const updatedRival: Rival = {
        ...rival,
        level: rivalLevel,
        team: [rivalMon],
        state: 'battling',
        stats: { ...rival.stats, episodes: rival.stats.episodes + 1 }
      };
      setRivals([updatedRival]);
      setPendingAreaProgress(true);
      setActiveBattleRivalId(rival.id);
    } else {
      await completeAreaProgress();
    }
  }, [rivals, currentArea, player.level]);

  const completeAreaProgress = useCallback(async () => {
    try {
      const progressData = await api.areas.progressToNext();
      if (progressData.area) {
        setCurrentArea(transformAreaData(progressData.area));
        setWildPokemon(progressData.wildPokemon.map(transformWildPokemonData));
        setWildDefeatedCount(0);
        setDefeatedMegaName(null);
        setPendingAreaProgress(false);
        alert(`Welcome to Area ${progressData.area.areaNumber} - ${progressData.area.biome.toUpperCase()}!`);
      }
    } catch (err) {
      console.error('Failed to progress to next area:', err);
      alert('Failed to progress to next area. Please try again.');
    }
  }, [transformAreaData, transformWildPokemonData]);

  useEffect(() => {
    if (!isAuthenticated || gameLoading || !player.hasSelectedStarter) return;

    setSaveStatus('saving');
    debouncedSave({
      position: { x: Math.round(player.position.x), y: Math.round(player.position.y) },
      level: player.level,
      money: player.money,
      inventory: player.inventory,
      team: player.team,
      storageBox: player.storageBox
    });
    
    const timer = setTimeout(() => setSaveStatus('saved'), 2500);
    return () => clearTimeout(timer);
  }, [player.position.x, player.position.y, player.level, player.money, player.inventory, player.storageBox, player.team, player.hasSelectedStarter, isAuthenticated, gameLoading, debouncedSave]);

  useEffect(() => {
    if (activeBattleRivalId || showInitialBattle) return;

    const interval = setInterval(() => {
      setRivals(prevRivals => prevRivals.map(rival => {
        if (rival.state === 'training') return rival;

        const moveX = (Math.random() > 0.5 ? 1 : -1) * (Math.random() > 0.6 ? TILE_SIZE : 0);
        const moveY = (Math.random() > 0.5 ? 1 : -1) * (Math.random() > 0.6 ? TILE_SIZE : 0);
        
        let newTeam = [...rival.team];
        
        if (rival.team.length < 6 && Math.random() < 0.1) {
          const aliveWild = wildPokemon.filter(w => w.isAlive);
          if (aliveWild.length > 0) {
            const nearbyWild = aliveWild.filter(w => {
              const dist = Math.sqrt(
                Math.pow(w.position.x - rival.position.x, 2) + 
                Math.pow(w.position.y - rival.position.y, 2)
              );
              return dist < TILE_SIZE * 5;
            });
            
            if (nearbyWild.length > 0) {
              const target = nearbyWild[Math.floor(Math.random() * nearbyWild.length)];
              const captureChance = 0.15 + (rival.stats.wins * 0.03);
              
              if (Math.random() < captureChance) {
                const capturedLevel = Math.max(target.level, rival.level);
                const updatedMoves = updateMovesForLevel(target.element, target.moves, capturedLevel);
                const capturedMon: Pokemon = {
                  id: `rival_captured_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
                  name: target.name,
                  element: target.element,
                  rarity: target.rarity,
                  level: capturedLevel,
                  hp: target.maxHp,
                  maxHp: target.maxHp,
                  baseHp: Math.max(15, target.maxHp - capturedLevel * 2),
                  attack: target.attack,
                  defense: target.defense,
                  moves: updatedMoves.moves,
                  sprite: target.sprite,
                  spriteVariant: target.spriteVariant || 0
                };
                newTeam.push(capturedMon);
                
                setWildPokemon(wprev => wprev.map(w => 
                  w.id === target.id ? { ...w, isAlive: false } : w
                ));
              }
            }
          }
        }
        
        return {
          ...rival,
          position: { x: rival.position.x + moveX, y: rival.position.y + moveY },
          state: Math.random() > 0.5 ? 'exploring' : 'idle',
          team: newTeam
        };
      }));
    }, 1500);

    return () => clearInterval(interval);
  }, [activeBattleRivalId, showInitialBattle, wildPokemon]);

  const activeRival = rivals.find(r => r.id === activeBattleRivalId);
  const trainingRival = rivals.find(r => r.id === trainingRivalId);

  if (authLoading || gameLoading) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated) {
    return (
      <AuthScreen 
        onLogin={login} 
        onRegister={register} 
        isLoading={authLoading} 
      />
    );
  }

  if (showStarterSelection) {
    return <StarterSelectionScreen onSelect={handleSelectStarter} />;
  }

  return (
    <div className="w-full h-screen bg-black overflow-hidden relative touch-none">
      <GameCanvas 
        player={player}
        rivals={rivals}
        wildPokemon={wildPokemon}
        mobileInput={isMobile && !isSpectatorMode ? mobileMove : undefined}
        onPlayerMove={(newPos) => {
          if (!isSpectatorMode) {
            setPlayer(prev => ({ ...prev, position: newPos }));
          }
        }}
        onRivalMove={(id, newPos) => {}}
        onEncounter={(rivalId) => {
            if (isSpectatorMode) return;
            const r = rivals.find(riv => riv.id === rivalId);
            if (r && r.state !== 'training') {
                setActiveBattleRivalId(rivalId);
            }
        }}
        onWildEncounter={handleWildEncounter}
        onEnterCenter={() => {
          if (!isSpectatorMode) {
            setInShop(true);
          }
        }}
      />

      <div className="absolute top-2 left-2 md:top-4 md:left-4 pointer-events-none">
        <h1 className="text-lg md:text-2xl font-game text-white drop-shadow-md">NEURO_MON</h1>
        {isSpectatorMode && (
          <div className="flex items-center gap-1 text-cyan-400 text-[10px] md:text-xs mt-1 bg-cyan-500/20 px-2 py-1 rounded border border-cyan-500/50" data-testid="indicator-spectator">
            <Eye className="w-3 h-3" />
            <span>SPECTATOR MODE</span>
          </div>
        )}
        {currentArea && (
          <div className="flex items-center gap-1 text-emerald-400 text-[10px] md:text-xs mt-1 bg-emerald-500/20 px-2 py-1 rounded border border-emerald-500/50" data-testid="indicator-area">
            <MapPin className="w-3 h-3" />
            <span>AREA {currentArea.areaNumber} • {currentArea.biome.toUpperCase()}</span>
          </div>
        )}
        {currentArea && (
          <div className="mt-1" data-testid="mega-indicator">
            {(() => {
              const mega = wildPokemon.find(w => w.isMega && w.isAlive);
              const megaDefeated = currentArea.megaId && !wildPokemon.find(w => w.isMega && w.isAlive);
              if (mega) {
                return (
                  <div className="flex items-center gap-1 text-yellow-400 text-[10px] md:text-xs bg-yellow-500/20 px-2 py-1 rounded border border-yellow-500/50 animate-pulse">
                    <span>👑</span>
                    <span>MEGA: {mega.name} (LVL {mega.level})</span>
                  </div>
                );
              } else if (megaDefeated) {
                return (
                  <div className="flex items-center gap-1 text-green-400 text-[10px] md:text-xs bg-green-500/20 px-2 py-1 rounded border border-green-500/50">
                    <span>✓</span>
                    <span>MEGA DEFEATED!</span>
                  </div>
                );
              }
              return null;
            })()}
          </div>
        )}
        <div className="font-mono text-[10px] md:text-xs text-gray-400 mt-1 md:mt-2">
            <div>POS: {Math.floor(player.position.x/TILE_SIZE)}, {Math.floor(player.position.y/TILE_SIZE)}</div>
            <div className="text-yellow-400">CREDITS: {player.money}</div>
            <div className="text-blue-400">NODES: {player.inventory.captureDevices}</div>
            <div className="text-green-400">LVL: {player.level}</div>
            <div className="text-cyan-400" data-testid="text-team-count">TEAM: {player.team?.length || 0}/6</div>
            {(player.storageBox?.length || 0) > 0 && <div className="text-purple-400" data-testid="text-storage-count">STORAGE: {player.storageBox.length}</div>}
            {wildPokemon.length > 0 && (
              <div className="text-pink-400" data-testid="text-wild-count">
                WILD: {wildPokemon.filter(w => w.isAlive).length}/{wildPokemon.length}
                {currentArea && (() => {
                  const total = wildPokemon.length;
                  const defeated = wildPokemon.filter(w => !w.isAlive).length;
                  const percent = total > 0 ? Math.round((defeated / total) * 100) : 0;
                  return <span className="text-gray-500 ml-1">({percent}%)</span>;
                })()}
              </div>
            )}
            {battlesWon > 0 && <div className="text-orange-400">WINS: {battlesWon}</div>}
        </div>
        {saveStatus === 'saving' && (
          <div className="text-cyan-400 text-[10px] md:text-xs mt-1 md:mt-2 animate-pulse">Saving...</div>
        )}
        {saveStatus === 'saved' && (
          <div className="text-green-400 text-[10px] md:text-xs mt-1 md:mt-2">Saved</div>
        )}
      </div>

      <div className="absolute top-2 right-2 md:top-4 md:right-4 pointer-events-auto flex gap-2">
        <button
          onClick={() => setShowNeuralWindow(prev => !prev)}
          className="p-2 bg-purple-900/80 hover:bg-purple-800 rounded-lg border border-purple-500 text-purple-200 text-xs font-game"
          data-testid="toggle-neural-window"
        >
          <Brain className="w-4 h-4 inline mr-1" />
          {showNeuralWindow ? 'Hide' : 'Show'} Neural
        </button>
        {!isSpectatorMode && (
          <Button
            data-testid="button-storage"
            variant="outline"
            size="sm"
            onClick={() => setShowStorage(true)}
            className="bg-cyan-900/80 border-cyan-600 text-cyan-300 hover:bg-cyan-800 text-xs md:text-sm px-2 md:px-3"
          >
            {isMobile ? '📦' : '📦 Storage'}
          </Button>
        )}
        <Button
          data-testid="button-logout"
          variant="outline"
          size="sm"
          onClick={logout}
          className="bg-gray-800/80 border-gray-600 text-gray-300 hover:bg-gray-700 text-xs md:text-sm px-2 md:px-3"
        >
          {isMobile ? '⏻' : `Logout (${user?.username})`}
        </Button>
      </div>
      
      {showNeuralWindow && !isMobile && rivals[0] && <RivalAI rival={rivals[0]} />}

      {showNeuralWindow && (
        <TrainingVisualizer 
           isTraining={!!trainingRivalId} 
           agentName={trainingRival?.name || "Agent"}
           onComplete={() => {
               setRivals(prev => prev.map(r => {
                   if (r.id === trainingRivalId) {
                       const variance = Math.floor(Math.random() * 3) - 1;
                       const newLevel = Math.max(1, player.level + variance);
                       
                       let newTeam = [...r.team].map(m => ({ ...m, level: newLevel, hp: m.maxHp }));
                       
                       if (newTeam.length < 6 && wildPokemon.length > 0) {
                         const aliveWild = wildPokemon.filter(w => w.isAlive);
                         if (aliveWild.length > 0) {
                           const captureTarget = aliveWild[Math.floor(Math.random() * aliveWild.length)];
                           const captureRoll = Math.random();
                           const captureChance = 0.3 + (r.stats.wins * 0.05);
                           
                           if (captureRoll < captureChance && newTeam.length < 6) {
                             const capturedLevel = Math.max(captureTarget.level, newLevel);
                             const updatedMoves = updateMovesForLevel(captureTarget.element, captureTarget.moves, capturedLevel);
                             const capturedPokemon: Pokemon = {
                               id: `rival_captured_${Date.now()}`,
                               name: captureTarget.name,
                               element: captureTarget.element,
                               rarity: captureTarget.rarity,
                               level: capturedLevel,
                               hp: captureTarget.maxHp,
                               maxHp: captureTarget.maxHp,
                               baseHp: captureTarget.maxHp - capturedLevel * 2,
                               attack: captureTarget.attack,
                               defense: captureTarget.defense,
                               moves: updatedMoves.moves,
                               sprite: captureTarget.sprite,
                               spriteVariant: captureTarget.spriteVariant || 0
                             };
                             newTeam.push(capturedPokemon);
                             
                             setWildPokemon(wprev => wprev.map(w => 
                               w.id === captureTarget.id ? { ...w, isAlive: false } : w
                             ));
                           }
                         }
                       }
                       
                       const updatedRival: Rival = {
                           ...r,
                           state: 'exploring',
                           level: newLevel,
                           team: newTeam
                       };
                       
                       updateRival(updatedRival);
                       return updatedRival;
                   }
                   return r;
               }));
               setTrainingRivalId(null);
           }}
        />
      )}

      {activeRival && !isSpectatorMode && (
        <BattleOverlay 
            isOpen={!!activeBattleRivalId} 
            rival={activeRival} 
            player={player}
            onGameOver={handleGameOver}
            onUseItem={(itemType) => {
              setPlayer(prev => ({
                ...prev,
                inventory: {
                  ...prev.inventory,
                  [itemType === 'oranBerry' ? 'oranBerries' : 'sitrusBerries']: 
                    prev.inventory[itemType === 'oranBerry' ? 'oranBerries' : 'sitrusBerries'] - 1
                }
              }));
            }}
            onClose={(result) => {
                const rivalId = activeBattleRivalId;
                setActiveBattleRivalId(null);
                setShowInitialBattle(false);
                
                if (rivalId) {
                  logBattle(rivalId, result.winner as 'player' | 'rival' | 'escape', result.reward);
                }
                
                setTrainingRivalId(rivalId);
                setRivals(prev => prev.map(r => {
                    if (r.id === rivalId) return { ...r, state: 'training' };
                    return r;
                }));

                if (result.updatedTeam) {
                    setPlayer(prev => ({ ...prev, team: result.updatedTeam! }));
                }

                if (result.winner === 'player') {
                    setBattlesWon(prev => prev + 1);
                    const MAX_LEVEL = 100;
                    if (result.reward) {
                        setPlayer(prev => ({ 
                            ...prev, 
                            money: prev.money + result.reward!,
                            level: Math.min(prev.level + 1, MAX_LEVEL),
                            team: prev.team.map(t => ({ 
                              ...t, 
                              level: Math.min(t.level + 1, MAX_LEVEL) 
                            }))
                        }));
                    }
                     setRivals(prev => prev.map(r => {
                        if (r.id === rivalId) {
                            const updated: Rival = {
                                ...r,
                                position: { x: player.position.x + 5 * TILE_SIZE, y: player.position.y + 5 * TILE_SIZE },
                                stats: { ...r.stats, losses: r.stats.losses + 1, episodes: r.stats.episodes + 1 },
                            };
                            updateRival(updated);
                            return updated;
                        }
                        return r;
                    }));

                    if (pendingAreaProgress) {
                        completeAreaProgress();
                    }

                } else if (result.winner === 'rival') {
                    setPlayer(prev => ({ ...prev, money: Math.max(0, prev.money - 10) }));
                    setRivals(prev => prev.map(r => {
                        if (r.id === rivalId) {
                            const updated: Rival = {
                                ...r,
                                position: { x: r.position.x + 5 * TILE_SIZE, y: r.position.y + 5 * TILE_SIZE },
                                stats: { ...r.stats, wins: r.stats.wins + 1, episodes: r.stats.episodes + 1 }
                            };
                            updateRival(updated);
                            return updated;
                        }
                        return r;
                    }));
                    if (pendingAreaProgress) {
                        setPendingAreaProgress(false);
                        setShowAreaTransition(true);
                    }
                }
            }} 
        />
      )}

      {battleWildPokemon && !isSpectatorMode && (
        <BattleOverlay 
            isOpen={!!activeBattleWildId && !!battleWildPokemon} 
            wildPokemon={battleWildPokemon}
            player={player}
            onGameOver={handleGameOver}
            onUseItem={(itemType) => {
              setPlayer(prev => ({
                ...prev,
                inventory: {
                  ...prev.inventory,
                  [itemType === 'oranBerry' ? 'oranBerries' : 'sitrusBerries']: 
                    prev.inventory[itemType === 'oranBerry' ? 'oranBerries' : 'sitrusBerries'] - 1
                }
              }));
            }}
            onClose={handleWildBattleEnd} 
        />
      )}

      {showAreaTransition && currentArea && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4" data-testid="area-transition-overlay">
          <div className="max-w-md w-full bg-gradient-to-b from-slate-900 to-slate-800 rounded-2xl border-2 border-yellow-500/50 p-6 text-center">
            <div className="text-yellow-400 text-4xl mb-4">👑</div>
            <h1 className="text-2xl font-game text-yellow-400 mb-2">AREA {currentArea.areaNumber} COMPLETE!</h1>
            <p className="text-gray-300 mb-4">You defeated the Mega {defeatedMegaName}!</p>
            
            <div className="bg-black/50 rounded-lg p-4 mb-4 text-left">
              <div className="flex justify-between text-sm text-gray-400 mb-2">
                <span>Biome:</span>
                <span className="text-emerald-400 capitalize">{currentArea.biome}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-400 mb-2">
                <span>Wild Defeated:</span>
                <span className="text-pink-400">{wildDefeatedCount}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-400 mb-2">
                <span>Battles Won:</span>
                <span className="text-orange-400">{battlesWon}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-400">
                <span>Credits Earned:</span>
                <span className="text-yellow-400">{player.money}</span>
              </div>
            </div>
            
            <div className="bg-cyan-900/30 rounded-lg p-3 mb-6 border border-cyan-500/30">
              <p className="text-cyan-400 text-xs">
                🧠 Neural weights from {defeatedMegaName} will transfer to the next area's wild Pokemon
              </p>
            </div>
            
            <Button
              data-testid="button-continue-area"
              onClick={handleAreaProgress}
              className="w-full bg-gradient-to-r from-yellow-600 to-yellow-500 hover:from-yellow-500 hover:to-yellow-400 text-black font-bold py-4 text-lg"
            >
              Continue to Area {currentArea.areaNumber + 1} →
            </Button>
          </div>
        </div>
      )}

      <ShopOverlay
        isOpen={inShop}
        money={player.money}
        onClose={() => {
            setInShop(false);
            setPlayer(prev => ({ ...prev, position: { x: prev.position.x, y: prev.position.y + TILE_SIZE }}));
        }}
        onBuy={(item) => {
            const prices: Record<string, number> = {
              captureDevice: SHOP_PRICES.captureDevice,
              oran_berry: SHOP_PRICES.oran_berry,
              attack_boost: SHOP_PRICES.attack_boost,
              defense_boost: SHOP_PRICES.defense_boost,
            };
            const price = prices[item] || 5;
            if (player.money >= price) {
                setPlayer(prev => {
                    const inv = { ...prev.inventory };
                    if (item === 'captureDevice') inv.captureDevices += 1;
                    else if (item === 'oran_berry') inv.oranBerries += 1;
                    else if (item === 'attack_boost') inv.powerChips += 1;
                    else if (item === 'defense_boost') inv.shieldChips += 1;
                    return { ...prev, money: prev.money - price, inventory: inv };
                });
            }
        }}
        onHeal={() => {
            setPlayer(prev => ({
                ...prev,
                team: prev.team.map(p => ({ ...p, hp: p.maxHp }))
            }));
            alert("Network coherence restored.");
        }}
      />

      <StorageOverlay
        isOpen={showStorage}
        player={player}
        onClose={(updatedPlayer) => {
          setPlayer(updatedPlayer);
          setShowStorage(false);
        }}
      />
      
      {isMobile && (
        <MobileControls 
          onMove={handleMobileMove}
          showAction={false}
        />
      )}
      
      {!isMobile && !isSpectatorMode && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/50 font-mono text-xs pointer-events-none">
          WASD TO MOVE • FIND CITIES FOR CENTERS
        </div>
      )}
      
      {isSpectatorMode && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-cyan-400/50 font-mono text-xs pointer-events-none">
          SPECTATOR MODE • WATCHING ONLY
        </div>
      )}

      <GameOverOverlay
        isOpen={isGameOver}
        player={player}
        battlesWon={battlesWon}
        onSpectatorMode={handleSpectatorMode}
        onNewGame={handleNewGame}
      />
    </div>
  );
}
