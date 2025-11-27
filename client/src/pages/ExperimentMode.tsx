import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameCanvas } from '@/components/game/GameCanvas';
import { RivalAI } from '@/components/game/RivalAI';
import { AIPlayerAgent } from '@/components/game/AIPlayerAgent';
import { BattleOverlay } from '@/components/game/BattleOverlay';
import { Player, Rival, Pokemon } from '@/game/types';
import { TILE_SIZE, MOVES, TYPE_CHART } from '@/game/constants';
import { generateStarterPokemon, generateRivalPokemon } from '@/game/monster-generator';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw, Zap, Brain, Bot, Trophy } from 'lucide-react';
import { ElementType } from '@/game/types';

const isSuperEffective = (attackerType: ElementType, defenderType: ElementType): boolean => {
  const strengths = TYPE_CHART[attackerType] || [];
  return strengths.includes(defenderType);
};

const calculateDamage = (attack: number, defense: number, power: number, superEffective: boolean): number => {
  const baseDamage = Math.max(1, attack + power - defense);
  return Math.round(superEffective ? baseDamage * 1.5 : baseDamage);
};

interface BattleStats {
  aiPlayerWins: number;
  aiRivalWins: number;
  totalBattles: number;
  currentStreak: number;
  longestStreak: number;
  aiPlayerGameOver: boolean;
  aiRivalGameOver: boolean;
  winner: 'player' | 'rival' | null;
}

export default function ExperimentMode() {
  const [isRunning, setIsRunning] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [battleStats, setBattleStats] = useState<BattleStats>({
    aiPlayerWins: 0,
    aiRivalWins: 0,
    totalBattles: 0,
    currentStreak: 0,
    longestStreak: 0,
    aiPlayerGameOver: false,
    aiRivalGameOver: false,
    winner: null
  });
  
  const [player, setPlayer] = useState<Player>(() => {
    const starter = generateStarterPokemon('fire', 'PyroNet');
    return {
      id: 'ai_player',
      type: 'player',
      position: { x: 100 * TILE_SIZE, y: 100 * TILE_SIZE },
      targetPosition: { x: 100 * TILE_SIZE, y: 100 * TILE_SIZE },
      direction: 'down',
      isMoving: false,
      sprite: 'player',
      name: 'AI Agent Alpha',
      level: 5,
      team: [starter],
      money: 100,
      inventory: {
        captureDevices: 5,
        potions: 3,
        oranBerries: 5,
        sitrusBerries: 2,
        powerChips: 2,
        shieldChips: 2
      },
      hasSelectedStarter: true
    };
  });

  const [rival, setRival] = useState<Rival>(() => {
    const rivalMon = generateRivalPokemon('water', 5);
    return {
      id: 'ai_rival',
      type: 'rival',
      position: { x: 102 * TILE_SIZE, y: 100 * TILE_SIZE },
      targetPosition: { x: 102 * TILE_SIZE, y: 100 * TILE_SIZE },
      direction: 'left',
      isMoving: false,
      sprite: 'rival',
      name: 'AI Agent Beta',
      level: 5,
      team: [rivalMon],
      state: 'exploring',
      stats: { wins: 0, losses: 0, episodes: 1 }
    };
  });

  const [activeBattle, setActiveBattle] = useState(false);
  const [battleLog, setBattleLog] = useState<string[]>([]);
  const [playerMon, setPlayerMon] = useState<Pokemon | null>(null);
  const [rivalMon, setRivalMon] = useState<Pokemon | null>(null);
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const battleIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const resetSimulation = useCallback(() => {
    setIsRunning(false);
    const newStarter = generateStarterPokemon('fire', 'PyroNet');
    const newRivalMon = generateRivalPokemon('water', 5);
    
    setPlayer(prev => ({
      ...prev,
      position: { x: 100 * TILE_SIZE, y: 100 * TILE_SIZE },
      team: [newStarter],
      level: 5,
      inventory: {
        captureDevices: 5,
        potions: 3,
        oranBerries: 5,
        sitrusBerries: 2,
        powerChips: 2,
        shieldChips: 2
      }
    }));
    
    setRival(prev => ({
      ...prev,
      position: { x: 102 * TILE_SIZE, y: 100 * TILE_SIZE },
      team: [newRivalMon],
      level: 5,
      state: 'exploring',
      stats: { wins: 0, losses: 0, episodes: 1 }
    }));
    
    setBattleStats({
      aiPlayerWins: 0,
      aiRivalWins: 0,
      totalBattles: 0,
      currentStreak: 0,
      longestStreak: 0,
      aiPlayerGameOver: false,
      aiRivalGameOver: false,
      winner: null
    });
    
    setActiveBattle(false);
    setBattleLog([]);
  }, []);

  useEffect(() => {
    if (!isRunning || activeBattle) return;

    const moveInterval = setInterval(() => {
      const distToRival = Math.sqrt(
        Math.pow(player.position.x - rival.position.x, 2) +
        Math.pow(player.position.y - rival.position.y, 2)
      );

      if (distToRival < TILE_SIZE * 2) {
        setActiveBattle(true);
        setBattleLog(['> Battle initiated between AI agents!']);
        setPlayerMon({ ...player.team[0] });
        setRivalMon({ ...rival.team[0] });
        setIsPlayerTurn(true);
        return;
      }

      setPlayer(prev => {
        const dx = rival.position.x - prev.position.x;
        const dy = rival.position.y - prev.position.y;
        const moveX = dx !== 0 ? (dx > 0 ? TILE_SIZE/2 : -TILE_SIZE/2) : 0;
        const moveY = dy !== 0 ? (dy > 0 ? TILE_SIZE/2 : -TILE_SIZE/2) : 0;
        
        return {
          ...prev,
          position: { x: prev.position.x + moveX, y: prev.position.y + moveY }
        };
      });

      setRival(prev => {
        const randomMove = Math.random() > 0.5;
        const moveX = randomMove ? (Math.random() > 0.5 ? TILE_SIZE/4 : -TILE_SIZE/4) : 0;
        const moveY = !randomMove ? (Math.random() > 0.5 ? TILE_SIZE/4 : -TILE_SIZE/4) : 0;
        
        return {
          ...prev,
          position: { x: prev.position.x + moveX, y: prev.position.y + moveY },
          state: 'exploring'
        };
      });
    }, 500 / speed);

    return () => clearInterval(moveInterval);
  }, [isRunning, activeBattle, player.position, rival.position, player.team, rival.team, speed]);

  useEffect(() => {
    if (!activeBattle || !playerMon || !rivalMon || !isRunning) {
      if (battleIntervalRef.current) {
        clearInterval(battleIntervalRef.current);
        battleIntervalRef.current = null;
      }
      return;
    }

    if (battleIntervalRef.current) {
      clearInterval(battleIntervalRef.current);
    }

    battleIntervalRef.current = setInterval(() => {
      if (playerMon.hp <= 0 || rivalMon.hp <= 0) {
        if (battleIntervalRef.current) {
          clearInterval(battleIntervalRef.current);
          battleIntervalRef.current = null;
        }
        return;
      }

      if (isPlayerTurn) {
        const moveIndex = Math.floor(Math.random() * playerMon.moves.length);
        const moveName = playerMon.moves[moveIndex] || 'tackle';
        const move = MOVES[moveName];
        const superEffective = isSuperEffective(move?.element || 'plasma', rivalMon.element);
        const damage = calculateDamage(playerMon.attack, rivalMon.defense, move?.power || 35, superEffective);
        
        setBattleLog(prev => [
          ...prev.slice(-8),
          `> ${playerMon.name} used ${move?.name || 'Attack'}! ${damage} damage${superEffective ? ' (Super Effective!)' : ''}`
        ]);
        
        setRivalMon(prev => prev ? { ...prev, hp: Math.max(0, prev.hp - damage) } : null);
        setIsPlayerTurn(false);
      } else {
        const moveIndex = Math.floor(Math.random() * rivalMon.moves.length);
        const moveName = rivalMon.moves[moveIndex] || 'tackle';
        const move = MOVES[moveName];
        const superEffective = isSuperEffective(move?.element || 'plasma', playerMon.element);
        const damage = calculateDamage(rivalMon.attack, playerMon.defense, move?.power || 35, superEffective);
        
        setBattleLog(prev => [
          ...prev.slice(-8),
          `> ${rivalMon.name} used ${move?.name || 'Attack'}! ${damage} damage${superEffective ? ' (Super Effective!)' : ''}`
        ]);
        
        setPlayerMon(prev => prev ? { ...prev, hp: Math.max(0, prev.hp - damage) } : null);
        setIsPlayerTurn(true);
      }
    }, 1000 / speed);

    return () => {
      if (battleIntervalRef.current) {
        clearInterval(battleIntervalRef.current);
        battleIntervalRef.current = null;
      }
    };
  }, [activeBattle, playerMon, rivalMon, isPlayerTurn, speed, isRunning]);

  const isTeamDefeated = useCallback((team: Pokemon[]): boolean => {
    return team.every(mon => mon.hp <= 0);
  }, []);

  useEffect(() => {
    if (!activeBattle || !playerMon || !rivalMon) return;
    if (battleStats.aiPlayerGameOver || battleStats.aiRivalGameOver) return;

    if (rivalMon.hp <= 0) {
      setBattleLog(prev => [...prev, `> ${rivalMon.name} fainted! AI Player wins this round!`]);
      
      const updatedRivalTeam = rival.team.map(mon => 
        mon.id === rivalMon.id ? { ...mon, hp: 0 } : mon
      );
      
      if (isTeamDefeated(updatedRivalTeam)) {
        setBattleLog(prev => [...prev, `> ALL OF AI RIVAL'S NEUROMONS DEFEATED!`, `> === AI PLAYER WINS THE SIMULATION! ===`]);
        setBattleStats(prev => ({
          ...prev,
          aiPlayerWins: prev.aiPlayerWins + 1,
          totalBattles: prev.totalBattles + 1,
          currentStreak: prev.currentStreak + 1,
          longestStreak: Math.max(prev.longestStreak, prev.currentStreak + 1),
          aiRivalGameOver: true,
          winner: 'player'
        }));
        setIsRunning(false);
        setActiveBattle(false);
        return;
      }
      
      setBattleStats(prev => ({
        ...prev,
        aiPlayerWins: prev.aiPlayerWins + 1,
        totalBattles: prev.totalBattles + 1,
        currentStreak: prev.currentStreak + 1,
        longestStreak: Math.max(prev.longestStreak, prev.currentStreak + 1)
      }));
      
      setTimeout(() => {
        const newPlayerMon = { ...player.team[0], hp: player.team[0].maxHp, level: player.team[0].level + 1 };
        const newRivalMon = generateRivalPokemon(rival.team[0].element, rival.team[0].level + 1);
        
        setPlayer(prev => ({
          ...prev,
          team: [newPlayerMon],
          level: prev.level + 1,
          position: { x: 100 * TILE_SIZE, y: 100 * TILE_SIZE }
        }));
        
        setRival(prev => ({
          ...prev,
          team: [newRivalMon],
          level: prev.level + 1,
          position: { x: 105 * TILE_SIZE, y: 100 * TILE_SIZE },
          state: 'exploring',
          stats: { ...prev.stats, losses: prev.stats.losses + 1, episodes: prev.stats.episodes + 1 }
        }));
        
        setActiveBattle(false);
        setPlayerMon(null);
        setRivalMon(null);
        setBattleLog([]);
      }, 2000 / speed);
    } else if (playerMon.hp <= 0) {
      setBattleLog(prev => [...prev, `> ${playerMon.name} fainted! AI Rival wins this round!`]);
      
      const updatedPlayerTeam = player.team.map(mon => 
        mon.id === playerMon.id ? { ...mon, hp: 0 } : mon
      );
      
      if (isTeamDefeated(updatedPlayerTeam)) {
        setBattleLog(prev => [...prev, `> ALL OF AI PLAYER'S NEUROMONS DEFEATED!`, `> === AI RIVAL WINS THE SIMULATION! ===`]);
        setBattleStats(prev => ({
          ...prev,
          aiRivalWins: prev.aiRivalWins + 1,
          totalBattles: prev.totalBattles + 1,
          currentStreak: 0,
          aiPlayerGameOver: true,
          winner: 'rival'
        }));
        setIsRunning(false);
        setActiveBattle(false);
        return;
      }
      
      setBattleStats(prev => ({
        ...prev,
        aiRivalWins: prev.aiRivalWins + 1,
        totalBattles: prev.totalBattles + 1,
        currentStreak: 0
      }));
      
      setTimeout(() => {
        const newPlayerMon = { ...player.team[0], hp: player.team[0].maxHp };
        const newRivalMon = { ...rival.team[0], hp: rival.team[0].maxHp, level: rival.team[0].level + 1 };
        
        setPlayer(prev => ({
          ...prev,
          team: [newPlayerMon],
          position: { x: 100 * TILE_SIZE, y: 100 * TILE_SIZE }
        }));
        
        setRival(prev => ({
          ...prev,
          team: [newRivalMon],
          level: prev.level + 1,
          position: { x: 105 * TILE_SIZE, y: 100 * TILE_SIZE },
          state: 'exploring',
          stats: { ...prev.stats, wins: prev.stats.wins + 1, episodes: prev.stats.episodes + 1 }
        }));
        
        setActiveBattle(false);
        setPlayerMon(null);
        setRivalMon(null);
        setBattleLog([]);
      }, 2000 / speed);
    }
  }, [playerMon?.hp, rivalMon?.hp, activeBattle, player.team, rival.team, speed, battleStats.aiPlayerGameOver, battleStats.aiRivalGameOver, isTeamDefeated]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-purple-900/20 to-black">
      <div className="absolute top-4 left-4 right-4 z-50 flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-cyan-400 font-mono tracking-wider flex items-center gap-2">
            <Zap className="w-6 h-6" />
            EXPERIMENT MODE
          </h1>
          <p className="text-gray-400 text-sm">AI vs AI Battle Simulation</p>
        </div>
        
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.location.href = '/'}
            className="bg-gray-800/80 border-gray-600"
            data-testid="button-back-home"
          >
            Back to Game
          </Button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row h-screen pt-20 p-4 gap-4">
        <div className="flex-1 relative rounded-xl overflow-hidden border border-cyan-500/30">
          <GameCanvas 
            player={player}
            rivals={[rival]}
            onPlayerMove={() => {}}
            onRivalMove={() => {}}
            onEncounter={() => {}}
            onEnterCenter={() => {}}
          />
          
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="absolute top-4 left-4 w-72"
          >
            <Card className="bg-black/80 border-cyan-500/50 backdrop-blur-md">
              <CardHeader className="pb-2 border-b border-cyan-500/20">
                <CardTitle className="text-sm font-mono flex items-center gap-2 text-cyan-400">
                  <Bot className="w-4 h-4" />
                  AI PLAYER (Alpha)
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-3 text-xs font-mono text-gray-300 space-y-1">
                <div>Level: {player.level}</div>
                <div>Monster: {player.team[0]?.name} ({player.team[0]?.element})</div>
                <div>HP: {playerMon?.hp ?? player.team[0]?.hp}/{player.team[0]?.maxHp}</div>
                <div>ATK: {player.team[0]?.attack} | DEF: {player.team[0]?.defense}</div>
              </CardContent>
            </Card>
          </motion.div>

          <RivalAI rival={rival} />
        </div>

        <div className="w-full lg:w-96 space-y-4">
          <Card className="bg-gray-800/80 border-gray-700">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg text-cyan-400 font-mono flex items-center gap-2">
                <Trophy className="w-5 h-5" />
                BATTLE STATISTICS
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {battleStats.winner && (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className={`p-4 rounded-lg border-2 text-center ${
                    battleStats.winner === 'player' 
                      ? 'bg-cyan-500/20 border-cyan-500' 
                      : 'bg-purple-500/20 border-purple-500'
                  }`}
                  data-testid="text-simulation-winner"
                >
                  <div className="text-lg font-bold font-mono">
                    {battleStats.winner === 'player' ? '🏆 AI PLAYER WINS!' : '🏆 AI RIVAL WINS!'}
                  </div>
                  <div className="text-xs text-gray-300 mt-1">Simulation Complete</div>
                </motion.div>
              )}

              <div className="grid grid-cols-2 gap-4 text-center">
                <div className={`p-3 rounded-lg border ${
                  battleStats.winner === 'player' 
                    ? 'bg-cyan-500/30 border-cyan-400' 
                    : 'bg-cyan-500/10 border-cyan-500/30'
                }`}>
                  <div className="text-2xl font-bold text-cyan-400">{battleStats.aiPlayerWins}</div>
                  <div className="text-xs text-gray-400">AI Player Wins</div>
                </div>
                <div className={`p-3 rounded-lg border ${
                  battleStats.winner === 'rival' 
                    ? 'bg-purple-500/30 border-purple-400' 
                    : 'bg-purple-500/10 border-purple-500/30'
                }`}>
                  <div className="text-2xl font-bold text-purple-400">{battleStats.aiRivalWins}</div>
                  <div className="text-xs text-gray-400">AI Rival Wins</div>
                </div>
              </div>
              
              <div className="flex justify-between text-sm text-gray-400">
                <span>Total Battles: {battleStats.totalBattles}</span>
                <span>Win Rate: {battleStats.totalBattles > 0 ? Math.round((battleStats.aiPlayerWins / battleStats.totalBattles) * 100) : 0}%</span>
              </div>
              
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Current Streak:</span>
                <Badge variant="outline" className="bg-green-500/20 border-green-500/50 text-green-400">
                  {battleStats.currentStreak}
                </Badge>
              </div>
              
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Longest Streak:</span>
                <Badge variant="outline" className="bg-yellow-500/20 border-yellow-500/50 text-yellow-400">
                  {battleStats.longestStreak}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800/80 border-gray-700">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg text-cyan-400 font-mono">CONTROLS</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Button
                  onClick={() => setIsRunning(!isRunning)}
                  disabled={battleStats.winner !== null}
                  className={isRunning ? 'bg-orange-600 hover:bg-orange-500' : 'bg-green-600 hover:bg-green-500'}
                  data-testid="button-toggle-simulation"
                >
                  {isRunning ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
                  {battleStats.winner ? 'Finished' : isRunning ? 'Pause' : 'Start'}
                </Button>
                <Button
                  variant="outline"
                  onClick={resetSimulation}
                  className="border-gray-600"
                  data-testid="button-reset-simulation"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Reset
                </Button>
              </div>
              
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Simulation Speed</label>
                <div className="flex gap-2">
                  {[1, 2, 4, 8].map(s => (
                    <Button
                      key={s}
                      size="sm"
                      variant={speed === s ? 'default' : 'outline'}
                      onClick={() => setSpeed(s)}
                      className={speed === s ? 'bg-cyan-600' : 'border-gray-600'}
                      data-testid={`button-speed-${s}`}
                    >
                      {s}x
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800/80 border-gray-700">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg text-cyan-400 font-mono">BATTLE LOG</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-black/50 rounded p-3 h-48 overflow-y-auto">
                <ul className="text-xs font-mono text-gray-300 space-y-1">
                  {battleLog.length === 0 ? (
                    <li className="text-gray-500">Waiting for battle to start...</li>
                  ) : (
                    battleLog.map((log, i) => (
                      <motion.li
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={
                          log.includes('WINS THE SIMULATION') ? 'text-yellow-400 font-bold text-sm' :
                          log.includes('ALL OF') ? 'text-orange-400 font-bold' :
                          log.includes('Super Effective') ? 'text-yellow-400' :
                          log.includes('wins') ? 'text-green-400' :
                          log.includes('fainted') ? 'text-red-400' :
                          'text-gray-300'
                        }
                      >
                        {log}
                      </motion.li>
                    ))
                  )}
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
