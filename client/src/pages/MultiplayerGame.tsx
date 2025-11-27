import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { GameCanvas } from '@/components/game/GameCanvas';
import { BattleOverlay } from '@/components/game/BattleOverlay';
import { ShopOverlay } from '@/components/game/ShopOverlay';
import { MobileControls } from '@/components/game/VirtualJoystick';
import { GameOverOverlay } from '@/components/game/GameOverOverlay';
import { Player, Rival } from '@/game/types';
import { TILE_SIZE, SHOP_PRICES, STARTER_OPTIONS, TYPE_COLORS } from '@/game/constants';
import { generateStarterPokemon, generateRivalPokemon } from '@/game/monster-generator';
import { useAuth } from '@/hooks/use-auth';
import { useMultiplayer, PlayerPosition } from '@/hooks/use-multiplayer';
import { useIsMobile } from '@/hooks/use-mobile';
import { api, Lobby } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Wifi, WifiOff, Users, Skull, ArrowLeft } from 'lucide-react';
import { setWorldSeed } from '@/game/world-generator';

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

function LoadingScreen({ message }: { message?: string }) {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="text-center">
        <div className="text-cyan-400 text-2xl font-mono mb-4">NEURO_MON</div>
        <div className="text-gray-400 animate-pulse">{message || 'Loading multiplayer game...'}</div>
      </div>
    </div>
  );
}

function MultiplayerGameOverOverlay({ 
  losingPlayerName, 
  isYou, 
  onBackToLobbies 
}: { 
  losingPlayerName: string;
  isYou: boolean;
  onBackToLobbies: () => void;
}) {
  return (
    <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50">
      <Card className="bg-gray-900 border-red-600 max-w-md mx-4">
        <CardHeader className="text-center">
          <div className="text-6xl mb-4">
            <Skull className="w-16 h-16 mx-auto text-red-500" />
          </div>
          <CardTitle className="text-3xl text-red-500 font-mono">
            GAME OVER
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-gray-300">
            {isYou 
              ? "You lost the battle! All players in your lobby have been defeated."
              : `${losingPlayerName} lost a battle. All players have been defeated.`
            }
          </p>
          <p className="text-gray-500 text-sm">
            In multiplayer mode, when one player loses, everyone loses together!
          </p>
          <Button
            data-testid="button-back-to-lobbies"
            onClick={onBackToLobbies}
            className="w-full bg-cyan-600 hover:bg-cyan-500"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Lobbies
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export default function MultiplayerGame() {
  const { lobbyId } = useParams<{ lobbyId: string }>();
  const [, setLocation] = useLocation();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const isMobile = useIsMobile();
  
  const [showStarterSelection, setShowStarterSelection] = useState(false);
  const [mobileMove, setMobileMove] = useState({ dx: 0, dy: 0 });
  const [isGameOver, setIsGameOver] = useState(false);
  const [battlesWon, setBattlesWon] = useState(0);
  const [inShop, setInShop] = useState(false);
  const lastPositionRef = useRef<{ x: number; y: number } | null>(null);

  const { data: lobby, isLoading: lobbyLoading, error: lobbyError } = useQuery({
    queryKey: ['lobby', lobbyId],
    queryFn: () => api.lobbies.get(lobbyId!),
    enabled: !!lobbyId && isAuthenticated,
    staleTime: Infinity,
  });

  const {
    otherPlayers,
    isConnected,
    gameOverPlayer,
    updatePosition,
    emitGameOver,
    resetGameOver,
  } = useMultiplayer(lobbyId || null, user?.id || null);

  const [player, setPlayer] = useState<Player>({
    id: 'p1',
    type: 'player',
    position: { x: 100 * TILE_SIZE, y: 100 * TILE_SIZE },
    targetPosition: { x: 100 * TILE_SIZE, y: 100 * TILE_SIZE },
    direction: 'down',
    isMoving: false,
    sprite: 'player',
    name: user?.username || 'Player',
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
  const [activeBattleRivalId, setActiveBattleRivalId] = useState<string | null>(null);

  useEffect(() => {
    if (lobby?.worldSeed) {
      setWorldSeed(lobby.worldSeed);
    }
  }, [lobby?.worldSeed]);

  useEffect(() => {
    if (user && !player.hasSelectedStarter) {
      setPlayer(prev => ({ ...prev, name: user.username }));
      setShowStarterSelection(true);
    }
  }, [user, player.hasSelectedStarter]);

  const handleSelectStarter = useCallback((element: 'fire' | 'water' | 'grass') => {
    const starter = STARTER_OPTIONS.find(s => s.element === element)!;
    const starterMon = generateStarterPokemon(element, starter.name);
    
    setPlayer(prev => ({
      ...prev,
      team: [starterMon],
      hasSelectedStarter: true
    }));

    const rivalMon = generateRivalPokemon(element, 5);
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
      state: 'exploring',
      stats: { wins: 0, losses: 0, episodes: 1 }
    }]);

    setShowStarterSelection(false);
  }, []);

  const handleMobileMove = useCallback((dx: number, dy: number) => {
    setMobileMove({ dx, dy });
  }, []);

  const handleGameOver = useCallback(() => {
    setActiveBattleRivalId(null);
    setIsGameOver(true);
    emitGameOver();
  }, [emitGameOver]);

  const handleBackToLobbies = useCallback(() => {
    setLocation('/lobbies');
  }, [setLocation]);

  useEffect(() => {
    if (gameOverPlayer) {
      setIsGameOver(true);
    }
  }, [gameOverPlayer]);

  useEffect(() => {
    if (!player.hasSelectedStarter) return;
    
    const currentPos = player.position;
    const lastPos = lastPositionRef.current;
    
    if (!lastPos || lastPos.x !== currentPos.x || lastPos.y !== currentPos.y) {
      updatePosition({
        id: user?.id || 'unknown',
        x: currentPos.x,
        y: currentPos.y,
        direction: player.direction,
        name: player.name,
      });
      lastPositionRef.current = { x: currentPos.x, y: currentPos.y };
    }
  }, [player.position.x, player.position.y, player.direction, player.hasSelectedStarter, user?.id, player.name, updatePosition]);

  useEffect(() => {
    if (activeBattleRivalId) return;

    const interval = setInterval(() => {
      setRivals(prevRivals => prevRivals.map(rival => {
        if (rival.state === 'training') return rival;

        const moveX = (Math.random() > 0.5 ? 1 : -1) * (Math.random() > 0.8 ? TILE_SIZE : 0);
        const moveY = (Math.random() > 0.5 ? 1 : -1) * (Math.random() > 0.8 ? TILE_SIZE : 0);
        
        return {
          ...rival,
          position: { x: rival.position.x + moveX, y: rival.position.y + moveY },
          state: Math.random() > 0.7 ? 'exploring' : 'idle'
        };
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, [activeBattleRivalId]);

  const activeRival = rivals.find(r => r.id === activeBattleRivalId);

  const otherPlayersAsRivals: Rival[] = Array.from(otherPlayers.values()).map((p: PlayerPosition) => ({
    id: `mp-${p.id}`,
    type: 'rival' as const,
    position: { x: p.x, y: p.y },
    targetPosition: { x: p.x, y: p.y },
    direction: p.direction as 'up' | 'down' | 'left' | 'right',
    isMoving: false,
    sprite: 'player',
    name: p.name || 'Player',
    level: 1,
    team: [],
    state: 'idle' as const,
    stats: { wins: 0, losses: 0, episodes: 0 }
  }));

  const allRivals = [...rivals, ...otherPlayersAsRivals];

  if (authLoading || lobbyLoading) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Card className="bg-gray-800 border-gray-700 max-w-md">
          <CardContent className="py-8 text-center">
            <p className="text-red-400 mb-4">Please log in to play multiplayer</p>
            <Button onClick={() => setLocation('/')} className="bg-cyan-600 hover:bg-cyan-500">
              Go to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (lobbyError || !lobby) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Card className="bg-gray-800 border-gray-700 max-w-md">
          <CardContent className="py-8 text-center">
            <p className="text-red-400 mb-4">Lobby not found</p>
            <Button onClick={handleBackToLobbies} className="bg-cyan-600 hover:bg-cyan-500">
              Back to Lobbies
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (showStarterSelection) {
    return <StarterSelectionScreen onSelect={handleSelectStarter} />;
  }

  const losingPlayerInfo = gameOverPlayer 
    ? lobby.players.find(p => p.playerId === gameOverPlayer)
    : null;
  const losingPlayerName = losingPlayerInfo?.playerName || 'A player';
  const isYouWhoDied = gameOverPlayer === user?.id;

  return (
    <div className="w-full h-screen bg-black overflow-hidden relative touch-none">
      <GameCanvas 
        player={player}
        rivals={allRivals}
        mobileInput={isMobile ? mobileMove : undefined}
        onPlayerMove={(newPos) => {
          setPlayer(prev => ({ ...prev, position: newPos }));
        }}
        onRivalMove={() => {}}
        onEncounter={(rivalId) => {
          if (rivalId.startsWith('mp-')) return;
          const r = rivals.find(riv => riv.id === rivalId);
          if (r && r.state !== 'training') {
            setActiveBattleRivalId(rivalId);
          }
        }}
        onEnterCenter={() => {
          setInShop(true);
        }}
      />

      <div className="absolute top-2 left-2 md:top-4 md:left-4 pointer-events-none">
        <h1 className="text-lg md:text-2xl font-game text-white drop-shadow-md">NEURO_MON</h1>
        <Badge 
          data-testid="badge-multiplayer"
          variant="outline"
          className="mt-1 border-purple-500 text-purple-400"
        >
          MULTIPLAYER
        </Badge>
        <div className="font-mono text-[10px] md:text-xs text-gray-400 mt-1 md:mt-2">
          <div>POS: {Math.floor(player.position.x/TILE_SIZE)}, {Math.floor(player.position.y/TILE_SIZE)}</div>
          <div className="text-yellow-400">CREDITS: {player.money}</div>
          <div className="text-blue-400">NODES: {player.inventory.captureDevices}</div>
          <div className="text-green-400">LVL: {player.level}</div>
          {battlesWon > 0 && <div className="text-purple-400">WINS: {battlesWon}</div>}
        </div>
      </div>

      <div className="absolute top-2 right-2 md:top-4 md:right-4 pointer-events-auto space-y-2">
        <div className="flex items-center gap-2 text-sm">
          {isConnected ? (
            <Badge className="bg-green-600 text-white">
              <Wifi className="w-3 h-3 mr-1" />
              Connected
            </Badge>
          ) : (
            <Badge variant="destructive">
              <WifiOff className="w-3 h-3 mr-1" />
              Disconnected
            </Badge>
          )}
        </div>
        <Button
          data-testid="button-leave-game"
          variant="outline"
          size="sm"
          onClick={handleBackToLobbies}
          className="bg-gray-800/80 border-gray-600 text-gray-300 hover:bg-gray-700 text-xs md:text-sm px-2 md:px-3"
        >
          {isMobile ? '←' : 'Leave Game'}
        </Button>
      </div>

      <div className="absolute bottom-20 md:bottom-4 left-2 md:left-4 pointer-events-none">
        <Card className="bg-gray-900/90 border-gray-700">
          <CardHeader className="py-2 px-3">
            <CardTitle className="text-xs text-gray-400 flex items-center gap-1">
              <Users className="w-3 h-3" />
              Players in Lobby
            </CardTitle>
          </CardHeader>
          <CardContent className="py-2 px-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs">
                <div className="w-2 h-2 rounded-full bg-cyan-400"></div>
                <span className="text-cyan-400">{player.name} (You)</span>
              </div>
              {Array.from(otherPlayers.values()).map((p: PlayerPosition) => (
                <div key={p.id} className="flex items-center gap-2 text-xs">
                  <div className="w-2 h-2 rounded-full bg-purple-400"></div>
                  <span className="text-gray-300">{p.name || 'Player'}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {activeRival && (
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
                  return {
                    ...r,
                    position: { x: player.position.x + 5 * TILE_SIZE, y: player.position.y + 5 * TILE_SIZE },
                    stats: { ...r.stats, losses: r.stats.losses + 1, episodes: r.stats.episodes + 1 },
                  };
                }
                return r;
              }));
            } else if (result.winner === 'rival') {
              setPlayer(prev => ({ ...prev, money: Math.max(0, prev.money - 10) }));
              setRivals(prev => prev.map(r => {
                if (r.id === rivalId) {
                  return {
                    ...r,
                    position: { x: r.position.x + 5 * TILE_SIZE, y: r.position.y + 5 * TILE_SIZE },
                    stats: { ...r.stats, wins: r.stats.wins + 1, episodes: r.stats.episodes + 1 }
                  };
                }
                return r;
              }));
            }
          }} 
        />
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
        }}
      />
      
      {isMobile && (
        <MobileControls 
          onMove={handleMobileMove}
          showAction={false}
        />
      )}
      
      {!isMobile && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/50 font-mono text-xs pointer-events-none">
          WASD TO MOVE • SHARED WORLD WITH OTHER PLAYERS
        </div>
      )}

      {isGameOver && (
        <MultiplayerGameOverOverlay
          losingPlayerName={losingPlayerName}
          isYou={isYouWhoDied}
          onBackToLobbies={handleBackToLobbies}
        />
      )}
    </div>
  );
}
